export type Language = 'tr' | 'en';
export type ThemeMode = 'dark' | 'light';

export type DeveloperRole = 'Developer A' | 'Developer B';
export type AgentRole = 'Director' | 'Implementer' | 'Reviewer' | 'VisualQA';
export type AgentModelId = 'claude-opus' | 'codex' | 'gemini-pro' | 'gemini-flash';
export type TaskComplexity = 'low' | 'medium' | 'high' | 'critical';
export type TaskCapability =
  'blender_mcp' | 'unity_cs' | 'deep_research' | 'vision_qa' | 'architecture' | 'code_review';

export type WorkflowStage = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type TaskStatus = 'active' | 'paused_quota' | 'blocked_conflict' | 'completed';
export type QuotaStatus = 'healthy' | 'warning' | 'exhausted';

export type EvidenceType =
  | 'blender_render'
  | 'unity_screenshot'
  | 'before_after'
  | 'camera_angle'
  | 'animation_strip'
  | 'gameplay_clip';

export interface VisualEvidenceItem {
  id: string;
  label: string;
  type: EvidenceType;
  path: string;
  reviewedByAgent: boolean;
  reviewedByHuman: boolean;
  notes: string;
}

export interface OrchestratorTask {
  id: string;
  taskCode: string;
  title: string;
  developerRole: DeveloperRole;
  agentRole: AgentRole;
  assignedModel: AgentModelId;
  complexity: TaskComplexity;
  capabilities: TaskCapability[];
  branch: string;
  workspacePath: string;
  scope: string;
  relevantSkills: string[];
  writablePaths: string[];
  protectedInputs: string[];
  acceptanceCriteria: string[];
  modifiedFiles: string[];
  outputAssets: string[];
  visualEvidence: VisualEvidenceItem[];
  validationResults: string;
  unperformedChecks: string[];
  knownLimitations: string[];
  automatedTestsPassed: boolean;
  humanPlanApproved: boolean;
  humanFinalApproved: boolean;
  stage: WorkflowStage;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AgentQuotaProfile {
  id: AgentModelId;
  name: string;
  provider: string;
  cliCommand: string;
  windowType: '5h_rolling' | 'daily_rpd';
  remainingPercent: number;
  usedTokens: number;
  limitTokens: number;
  costTier: 1 | 2 | 3 | 4;
  supportsVision: boolean;
  strengths: TaskCapability[];
  roleAffinities: Record<AgentRole, number>;
  status: QuotaStatus;
}

export interface CheckpointRecord {
  id: string;
  taskId: string;
  taskCode: string;
  fromModel: AgentModelId;
  toModel: AgentModelId;
  preservedRole: AgentRole;
  preservedWritablePaths: string[];
  stageAtHandoff: WorkflowStage;
  reason: string;
  modifiedFilesSnapshot: string[];
  estimatedTokensSaved: number;
  summary: string;
  createdAt: string;
}

export interface WorkspaceState {
  projectName: string;
  repoUrl: string;
  defaultBranch: string;
  protectedGlobalFiles: string[];
  tasks: OrchestratorTask[];
  agentQuotas: AgentQuotaProfile[];
  checkpoints: CheckpointRecord[];
  updatedAt: string;
}
