import type { OrchestratorTask } from '../types/orchestrator';

export type ConflictSeverity = 'safe' | 'conflict_block' | 'hard_block';

export interface ConflictDetail {
  type: 'main_branch_write' | 'protected_input_violation' | 'concurrent_write_overlap';
  path: string;
  conflictingPath?: string;
  conflictingTaskCode?: string;
  conflictingDeveloper?: string;
}

export interface ConflictCheckResult {
  severity: ConflictSeverity;
  canProceed: boolean;
  conflicts: ConflictDetail[];
  recommendedBranch: string;
  recommendedWorktreeCmd: string;
  normalizedWritablePaths: string[];
}

export function normalizePath(rawPath: string): string {
  return rawPath
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/\/+/g, '/')
    .replace(/\/$/, '');
}

function stripGlobTail(path: string): string {
  return path
    .replace(/\/\*\*$/, '')
    .replace(/\/\*$/, '')
    .replace(/\*$/, '');
}

export function doPathsOverlap(pathA: string, pathB: string): boolean {
  const a = normalizePath(pathA);
  const b = normalizePath(pathB);
  if (!a || !b) return false;
  if (a === b) return true;

  const baseA = stripGlobTail(a);
  const baseB = stripGlobTail(b);
  const isGlobA = a.includes('*');
  const isGlobB = b.includes('*');

  if (baseA === baseB) return true;
  if (isGlobA && (b === baseA || b.startsWith(`${baseA}/`))) return true;
  if (isGlobB && (a === baseB || a.startsWith(`${baseB}/`))) return true;
  if (a.startsWith(`${b}/`) || b.startsWith(`${a}/`)) return true;

  return false;
}

export interface ConflictCheckInput {
  taskId?: string;
  taskCode: string;
  branch: string;
  writablePaths: string[];
  protectedInputs: string[];
  globalProtectedFiles: string[];
  existingTasks: OrchestratorTask[];
}

export function evaluateFileConflicts(input: ConflictCheckInput): ConflictCheckResult {
  const conflicts: ConflictDetail[] = [];
  const normalizedBranch = input.branch.trim();
  const normalizedWritablePaths = input.writablePaths
    .map(normalizePath)
    .filter((p) => p.length > 0);

  if (normalizedBranch === 'main' || normalizedBranch === 'master') {
    conflicts.push({
      type: 'main_branch_write',
      path: normalizedBranch,
    });
  }

  const allProtected = [
    ...input.protectedInputs.map(normalizePath),
    ...input.globalProtectedFiles.map(normalizePath),
  ].filter((p) => p.length > 0);

  for (const writable of normalizedWritablePaths) {
    for (const protectedPath of allProtected) {
      if (doPathsOverlap(writable, protectedPath)) {
        conflicts.push({
          type: 'protected_input_violation',
          path: writable,
          conflictingPath: protectedPath,
        });
      }
    }
  }

  const activeOthers = input.existingTasks.filter(
    (task) =>
      task.id !== input.taskId && (task.status === 'active' || task.status === 'paused_quota'),
  );

  for (const writable of normalizedWritablePaths) {
    for (const other of activeOthers) {
      for (const otherWritable of other.writablePaths.map(normalizePath)) {
        if (doPathsOverlap(writable, otherWritable)) {
          conflicts.push({
            type: 'concurrent_write_overlap',
            path: writable,
            conflictingPath: otherWritable,
            conflictingTaskCode: other.taskCode,
            conflictingDeveloper: other.developerRole,
          });
        }
      }
    }
  }

  const hasHardBlock = conflicts.some(
    (c) => c.type === 'main_branch_write' || c.type === 'protected_input_violation',
  );
  const hasConflictBlock = conflicts.some((c) => c.type === 'concurrent_write_overlap');

  const severity: ConflictSeverity = hasHardBlock
    ? 'hard_block'
    : hasConflictBlock
      ? 'conflict_block'
      : 'safe';

  const slug =
    input.taskCode
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '') || 'task';
  const recommendedBranch =
    normalizedBranch && normalizedBranch !== 'main' && normalizedBranch !== 'master'
      ? normalizedBranch
      : `feat/${slug}`;
  const recommendedWorktreeCmd = `git worktree add ../wt-${slug} -b ${recommendedBranch}`;

  return {
    severity,
    canProceed: severity === 'safe',
    conflicts,
    recommendedBranch,
    recommendedWorktreeCmd,
    normalizedWritablePaths,
  };
}
