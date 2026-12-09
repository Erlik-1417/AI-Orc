import type { AgentQuotaProfile, CheckpointRecord, OrchestratorTask } from '../types/orchestrator';

export function buildTaskSchemaJson(task: OrchestratorTask): string {
  const payload = {
    task_id: task.taskCode,
    developer_role: task.developerRole,
    agent_role: task.agentRole,
    assigned_model: task.assignedModel,
    branch: task.branch,
    workspace: task.workspacePath,
    stage: task.stage,
    task_scope: task.scope,
    relevant_skills: task.relevantSkills,
    writable_paths: task.writablePaths,
    protected_inputs: task.protectedInputs,
    acceptance_criteria: task.acceptanceCriteria,
    modified_files: task.modifiedFiles,
    output_assets: task.outputAssets,
    visual_evidence_paths: task.visualEvidence.map((v) => ({
      path: v.path,
      type: v.type,
      reviewed_by_agent: v.reviewedByAgent,
      reviewed_by_human: v.reviewedByHuman,
    })),
    validation_results: task.validationResults,
    unperformed_checks: task.unperformedChecks,
    known_limitations: task.knownLimitations,
    approval_requirements: {
      human_plan_approved: task.humanPlanApproved,
      automated_tests_passed: task.automatedTestsPassed,
      human_final_approved: task.humanFinalApproved,
    },
  };
  return JSON.stringify(payload, null, 2);
}

export function buildEnglishAgentPrompt(
  task: OrchestratorTask,
  latestCheckpoint?: CheckpointRecord,
): string {
  const lines = [
    `# TASK HANDOFF BRIEF — ${task.taskCode}`,
    ``,
    `## Role & Scope Contract (Immutable)`,
    `- Role: ${task.agentRole} (${task.developerRole})`,
    `- Branch: ${task.branch}`,
    `- Working Directory: ${task.workspacePath}`,
    `- Current Stage: ${task.stage}/9`,
    ``,
    `## Objective`,
    task.scope,
    ``,
    `## Load Only These Role Skills`,
    ...task.relevantSkills.map((s) => `- ${s}`),
    ``,
    `## Writable Paths (Strict Boundary)`,
    ...task.writablePaths.map((p) => `- ${p}`),
    ``,
    `## Protected Inputs (DO NOT MODIFY)`,
    ...task.protectedInputs.map((p) => `- ${p}`),
    ``,
    `## Acceptance Criteria`,
    ...task.acceptanceCriteria.map((c, idx) => `${idx + 1}. ${c}`),
  ];

  if (latestCheckpoint) {
    lines.push(
      ``,
      `## Previous Checkpoint (Resume Without Redoing Completed Work)`,
      `- Previous Agent: ${latestCheckpoint.fromModel} -> Handoff To: ${latestCheckpoint.toModel}`,
      `- Reason: ${latestCheckpoint.reason}`,
      `- Already Modified Files: ${latestCheckpoint.modifiedFilesSnapshot.join(', ') || 'None'}`,
      `- Checkpoint Summary: ${latestCheckpoint.summary}`,
    );
  }

  lines.push(
    ``,
    `## Reporting Rules`,
    `- Never claim visual evidence was reviewed unless you inspected the rendered image.`,
    `- Report modified files, validation output, unperformed checks, and known limitations in structured JSON.`,
  );

  return lines.join('\n');
}

export function buildLocalCliBridgeCommands(
  task: OrchestratorTask,
  agent?: AgentQuotaProfile,
): string {
  const slug = task.taskCode.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  const worktreeCmd = `git worktree add ../wt-${slug} -b ${task.branch}`;

  let cliCmd = `gemini -p "$(cat .ai-orc/${slug}-prompt.md)" --output-format json`;
  if (task.assignedModel === 'claude-opus') {
    cliCmd = `claude -p "$(cat .ai-orc/${slug}-prompt.md)" --output-format json`;
  } else if (task.assignedModel === 'codex') {
    cliCmd = `codex exec --json --output-schema .ai-orc/task-schema.json "$(cat .ai-orc/${slug}-prompt.md)"`;
  }

  return [
    `# 1. Create isolated Git worktree (prevents parallel file conflicts)`,
    worktreeCmd,
    `cd ../wt-${slug}`,
    ``,
    `# 2. Verify working directory & branch before launching agent`,
    `git branch --show-current && git status -s`,
    ``,
    `# 3. Run official unmodified CLI (${agent?.name ?? task.assignedModel})`,
    cliCmd,
  ].join('\n');
}
