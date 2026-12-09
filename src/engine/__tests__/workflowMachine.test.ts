import { describe, expect, it } from 'vitest';
import { createDefaultAgents, createSeedWorkspace } from '../../data/seedData';
import { advanceTaskStage, canAdvanceStage, executeQuotaHandoff } from '../workflowMachine';

describe('workflowMachine', () => {
  it('blocks Stage 3 progression without human plan approval', () => {
    const workspace = createSeedWorkspace();
    const cameraTask = workspace.tasks.find((t) => t.taskCode === 'SYS-204')!;

    const check = canAdvanceStage(cameraTask);
    expect(check.allowed).toBe(false);
    expect(check.blockingReasonKey).toBe('human_plan_approval_required');

    const advanced = advanceTaskStage({ ...cameraTask, humanPlanApproved: true });
    expect(advanced.validation.allowed).toBe(true);
    expect(advanced.task.stage).toBe(4);
  });

  it('blocks Stage 8 progression while visual evidence remains unreviewed', () => {
    const workspace = createSeedWorkspace();
    const artTask = workspace.tasks.find((t) => t.taskCode === 'ART-101')!;

    const check = canAdvanceStage(artTask);
    expect(check.allowed).toBe(false);
    expect(check.blockingReasonKey).toBe('unreviewed_visual_evidence');
  });

  it('executes role-preserving quota handoff and records checkpoint snapshot', () => {
    const workspace = createSeedWorkspace();
    const artTask = workspace.tasks.find((t) => t.taskCode === 'ART-101')!;
    const agents = createDefaultAgents().map((a) =>
      a.id === 'claude-opus' ? { ...a, remainingPercent: 0, status: 'exhausted' as const } : a,
    );

    const handoff = executeQuotaHandoff(artTask, agents, 'Claude Opus 5h quota exhausted');
    expect(handoff.success).toBe(true);
    expect(handoff.updatedTask.assignedModel).not.toBe('claude-opus');
    expect(handoff.updatedTask.agentRole).toBe(artTask.agentRole);
    expect(handoff.updatedTask.writablePaths).toEqual(artTask.writablePaths);
    expect(handoff.checkpoint?.stageAtHandoff).toBe(artTask.stage);
  });
});
