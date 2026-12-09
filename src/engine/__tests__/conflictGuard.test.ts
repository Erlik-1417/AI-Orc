import { describe, expect, it } from 'vitest';
import { createSeedWorkspace } from '../../data/seedData';
import { doPathsOverlap, evaluateFileConflicts } from '../conflictGuard';

describe('conflictGuard', () => {
  it('detects glob and nested directory overlaps accurately', () => {
    expect(
      doPathsOverlap('Assets/Scripts/Camera/*', 'Assets/Scripts/Camera/SpringArmSolver.cs'),
    ).toBe(true);
    expect(doPathsOverlap('Assets/Scripts/Camera/*', 'Assets/Scripts/Audio/SoundManager.cs')).toBe(
      false,
    );
  });

  it('hard-blocks direct writes to main branch and protected files', () => {
    const workspace = createSeedWorkspace();
    const result = evaluateFileConflicts({
      taskCode: 'TEST-99',
      branch: 'main',
      writablePaths: ['PROJECT_STATUS.md'],
      protectedInputs: [],
      globalProtectedFiles: workspace.protectedGlobalFiles,
      existingTasks: workspace.tasks,
    });

    expect(result.severity).toBe('hard_block');
    expect(result.canProceed).toBe(false);
    expect(result.conflicts.some((c) => c.type === 'main_branch_write')).toBe(true);
    expect(result.conflicts.some((c) => c.type === 'protected_input_violation')).toBe(true);
  });

  it('blocks concurrent writes overlapping another active task', () => {
    const workspace = createSeedWorkspace();
    const result = evaluateFileConflicts({
      taskCode: 'SYS-299',
      branch: 'feat/sys-299-camera-fx',
      writablePaths: ['Assets/Scripts/Camera/LockOnIndicator.cs'],
      protectedInputs: [],
      globalProtectedFiles: workspace.protectedGlobalFiles,
      existingTasks: workspace.tasks,
    });

    expect(result.severity).toBe('conflict_block');
    expect(result.canProceed).toBe(false);
    expect(result.conflicts[0]?.conflictingTaskCode).toBe('SYS-204');
  });
});
