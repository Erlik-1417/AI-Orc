import type {
  AgentQuotaProfile,
  CheckpointRecord,
  OrchestratorTask,
  WorkflowStage,
} from '../types/orchestrator';
import { routeTaskToModel } from './modelRouter';

export interface StageDefinition {
  stage: WorkflowStage;
  key: string;
  owner: 'Director' | 'Human' | 'Implementer' | 'Reviewer';
  gateType: 'none' | 'human_plan' | 'evidence_required' | 'visual_qa' | 'final_approval';
}

export const WORKFLOW_STAGES: StageDefinition[] = [
  { stage: 1, key: 'stage_1_research', owner: 'Director', gateType: 'none' },
  { stage: 2, key: 'stage_2_plan', owner: 'Director', gateType: 'none' },
  { stage: 3, key: 'stage_3_human_approval', owner: 'Human', gateType: 'human_plan' },
  { stage: 4, key: 'stage_4_prompt_gen', owner: 'Director', gateType: 'none' },
  { stage: 5, key: 'stage_5_execute', owner: 'Implementer', gateType: 'none' },
  { stage: 6, key: 'stage_6_report', owner: 'Implementer', gateType: 'evidence_required' },
  { stage: 7, key: 'stage_7_audit', owner: 'Reviewer', gateType: 'none' },
  { stage: 8, key: 'stage_8_visual_qa', owner: 'Human', gateType: 'visual_qa' },
  { stage: 9, key: 'stage_9_pr_ready', owner: 'Human', gateType: 'final_approval' },
];

export interface StageTransitionValidation {
  allowed: boolean;
  blockingReasonKey?:
    | 'conflict_blocked'
    | 'quota_paused'
    | 'human_plan_approval_required'
    | 'automated_tests_required'
    | 'unreviewed_visual_evidence'
    | 'human_final_approval_required'
    | 'already_completed';
}

export function canAdvanceStage(task: OrchestratorTask): StageTransitionValidation {
  if (task.stage >= 9 && task.status === 'completed') {
    return { allowed: false, blockingReasonKey: 'already_completed' };
  }
  if (task.status === 'blocked_conflict') {
    return { allowed: false, blockingReasonKey: 'conflict_blocked' };
  }
  if (task.status === 'paused_quota') {
    return { allowed: false, blockingReasonKey: 'quota_paused' };
  }
  if (task.stage === 3 && !task.humanPlanApproved) {
    return { allowed: false, blockingReasonKey: 'human_plan_approval_required' };
  }
  if (task.stage === 6 && !task.automatedTestsPassed) {
    return { allowed: false, blockingReasonKey: 'automated_tests_required' };
  }
  if (task.stage === 8) {
    const hasUnreviewedEvidence = task.visualEvidence.some(
      (item) => !item.reviewedByHuman || !item.reviewedByAgent,
    );
    if (task.visualEvidence.length > 0 && hasUnreviewedEvidence) {
      return { allowed: false, blockingReasonKey: 'unreviewed_visual_evidence' };
    }
  }
  if (task.stage === 9 && !task.humanFinalApproved) {
    return { allowed: false, blockingReasonKey: 'human_final_approval_required' };
  }
  return { allowed: true };
}

export function advanceTaskStage(task: OrchestratorTask): {
  task: OrchestratorTask;
  validation: StageTransitionValidation;
} {
  const validation = canAdvanceStage(task);
  if (!validation.allowed) {
    return { task, validation };
  }

  const now = new Date().toISOString();
  if (task.stage === 9) {
    return {
      validation,
      task: {
        ...task,
        status: 'completed',
        updatedAt: now,
      },
    };
  }

  return {
    validation,
    task: {
      ...task,
      stage: (task.stage + 1) as WorkflowStage,
      updatedAt: now,
    },
  };
}

export interface HandoffExecutionResult {
  success: boolean;
  updatedTask: OrchestratorTask;
  checkpoint: CheckpointRecord | null;
  reasonKey: 'handoff_completed' | 'no_fallback_available';
}

export function executeQuotaHandoff(
  task: OrchestratorTask,
  agents: AgentQuotaProfile[],
  reason: string,
): HandoffExecutionResult {
  const routing = routeTaskToModel(
    {
      role: task.agentRole,
      complexity: task.complexity,
      requiredCapabilities: task.capabilities,
      excludeModels: [task.assignedModel],
    },
    agents,
  );

  const now = new Date().toISOString();

  if (!routing.selectedModel) {
    return {
      success: false,
      updatedTask: {
        ...task,
        status: 'paused_quota',
        updatedAt: now,
      },
      checkpoint: null,
      reasonKey: 'no_fallback_available',
    };
  }

  const checkpoint: CheckpointRecord = {
    id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    taskId: task.id,
    taskCode: task.taskCode,
    fromModel: task.assignedModel,
    toModel: routing.selectedModel,
    preservedRole: task.agentRole,
    preservedWritablePaths: [...task.writablePaths],
    stageAtHandoff: task.stage,
    reason,
    modifiedFilesSnapshot: [...task.modifiedFiles],
    estimatedTokensSaved: Math.max(18000, task.stage * 14500),
    summary: `Stage ${task.stage} checkpoint preserved. Scope & write bounds locked (${task.writablePaths.join(', ')}).`,
    createdAt: now,
  };

  const updatedTask: OrchestratorTask = {
    ...task,
    assignedModel: routing.selectedModel,
    status: 'active',
    updatedAt: now,
  };

  return {
    success: true,
    updatedTask,
    checkpoint,
    reasonKey: 'handoff_completed',
  };
}
