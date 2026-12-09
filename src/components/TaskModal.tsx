import { useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, X } from 'lucide-react';
import { evaluateFileConflicts } from '../engine/conflictGuard';
import { routeTaskToModel } from '../engine/modelRouter';
import { formatCapabilityLabel } from '../i18n/labels';
import { useI18n } from '../i18n/useI18n';
import type {
  AgentQuotaProfile,
  AgentRole,
  DeveloperRole,
  OrchestratorTask,
  TaskCapability,
  TaskComplexity,
} from '../types/orchestrator';

interface TaskModalProps {
  agents: AgentQuotaProfile[];
  existingTasks: OrchestratorTask[];
  globalProtectedFiles: string[];
  onClose: () => void;
  onCreate: (task: OrchestratorTask) => void;
}

const ALL_CAPABILITIES: TaskCapability[] = [
  'blender_mcp',
  'unity_cs',
  'deep_research',
  'vision_qa',
  'architecture',
  'code_review',
];

export function TaskModal({
  agents,
  existingTasks,
  globalProtectedFiles,
  onClose,
  onCreate,
}: TaskModalProps) {
  const { lang, t } = useI18n();
  const [taskCode, setTaskCode] = useState(`ART-${105 + existingTasks.length}`);
  const [title, setTitle] = useState('');
  const [developerRole, setDeveloperRole] = useState<DeveloperRole>('Developer A');
  const [agentRole, setAgentRole] = useState<AgentRole>('Implementer');
  const [complexity, setComplexity] = useState<TaskComplexity>('medium');
  const [capabilities, setCapabilities] = useState<TaskCapability[]>(['unity_cs']);
  const [branch, setBranch] = useState('feat/new-task-module');
  const [scope, setScope] = useState('');
  const [skillsText, setSkillsText] = useState('unity-gameplay-cs/SKILL.md');
  const [writableText, setWritableText] = useState('Assets/Scripts/Inventory/*');
  const [protectedText, setProtectedText] = useState('PROJECT_STATUS.md, DESIGN_DECISIONS.md');
  const [criteriaText, setCriteriaText] = useState(
    'Compiles cleanly with zero Unity warnings\nUnit tests pass\nVisual screenshot reviewed by human',
  );

  const writablePaths = useMemo(
    () =>
      writableText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [writableText],
  );

  const protectedInputs = useMemo(
    () =>
      protectedText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [protectedText],
  );

  const conflictResult = useMemo(
    () =>
      evaluateFileConflicts({
        taskCode,
        branch,
        writablePaths,
        protectedInputs,
        globalProtectedFiles,
        existingTasks,
      }),
    [taskCode, branch, writablePaths, protectedInputs, globalProtectedFiles, existingTasks],
  );

  const routingDecision = useMemo(
    () =>
      routeTaskToModel(
        {
          role: agentRole,
          complexity,
          requiredCapabilities: capabilities,
        },
        agents,
      ),
    [agentRole, complexity, capabilities, agents],
  );

  function toggleCap(cap: TaskCapability) {
    setCapabilities((prev) =>
      prev.includes(cap) ? prev.filter((item) => item !== cap) : [...prev, cap],
    );
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !scope.trim()) return;

    const now = new Date().toISOString();
    const slug = taskCode.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
    const newTask: OrchestratorTask = {
      id: `task-${Date.now()}`,
      taskCode: taskCode.trim().toUpperCase(),
      title: title.trim(),
      developerRole,
      agentRole,
      assignedModel: routingDecision.selectedModel ?? 'gemini-pro',
      complexity,
      capabilities,
      branch: conflictResult.recommendedBranch,
      workspacePath: `../wt-${slug}`,
      scope: scope.trim(),
      relevantSkills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      writablePaths,
      protectedInputs,
      acceptanceCriteria: criteriaText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      modifiedFiles: [],
      outputAssets: [],
      visualEvidence: [],
      validationResults: 'Pending execution',
      unperformedChecks: ['Automated tests pending'],
      knownLimitations: [],
      automatedTestsPassed: false,
      humanPlanApproved: false,
      humanFinalApproved: false,
      stage: 1,
      status: conflictResult.canProceed ? 'active' : 'blocked_conflict',
      createdAt: now,
      updatedAt: now,
    };

    onCreate(newTask);
    onClose();
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="create-task-h">
      <div className="modal-panel" style={{ maxWidth: 740 }}>
        <div className="section-header">
          <h2 id="create-task-h" className="section-title">
            {t('createTaskTitle')}
          </h2>
          <button
            type="button"
            className="btn icon-btn"
            onClick={onClose}
            aria-label={t('closeBtn')}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field">
            <label htmlFor="t-code">{t('taskCodeLabel')}</label>
            <input
              id="t-code"
              className="input mono"
              value={taskCode}
              onChange={(e) => setTaskCode(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="t-dev">{t('developerLabel')}</label>
            <select
              id="t-dev"
              className="select"
              value={developerRole}
              onChange={(e) => setDeveloperRole(e.target.value as DeveloperRole)}
            >
              <option value="Developer A">Developer A (World & Art)</option>
              <option value="Developer B">Developer B (Gameplay & Systems)</option>
            </select>
          </div>

          <div className="field field-full">
            <label htmlFor="t-title">{t('taskTitleLabel')}</label>
            <input
              id="t-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Dungeon Torch Volumetric Flicker & Lightmap Bake"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="t-role">{t('roleLabel')}</label>
            <select
              id="t-role"
              className="select"
              value={agentRole}
              onChange={(e) => setAgentRole(e.target.value as AgentRole)}
            >
              <option value="Director">Director</option>
              <option value="Implementer">Implementer</option>
              <option value="Reviewer">Reviewer</option>
              <option value="VisualQA">VisualQA</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="t-comp">{t('complexityLabel')}</label>
            <select
              id="t-comp"
              className="select"
              value={complexity}
              onChange={(e) => setComplexity(e.target.value as TaskComplexity)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div className="field field-full">
            <label>{t('capabilitiesLabel')}</label>
            <div className="chip-group">
              {ALL_CAPABILITIES.map((cap) => (
                <button
                  key={cap}
                  type="button"
                  className={`chip-toggle ${capabilities.includes(cap) ? 'selected' : ''}`}
                  onClick={() => toggleCap(cap)}
                >
                  {formatCapabilityLabel(cap, lang)}
                </button>
              ))}
            </div>
          </div>

          <div className="field field-full">
            <label htmlFor="t-scope">{t('scopeLabel')}</label>
            <textarea
              id="t-scope"
              className="textarea"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              placeholder="Describe exact deliverables and boundaries..."
              required
            />
          </div>

          <div className="field">
            <label htmlFor="t-branch">{t('testBranch')}</label>
            <input
              id="t-branch"
              className="input mono"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="t-skills">{t('skillsLabel')}</label>
            <input
              id="t-skills"
              className="input mono"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="t-writable">{t('testWritablePaths')}</label>
            <input
              id="t-writable"
              className="input mono"
              value={writableText}
              onChange={(e) => setWritableText(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="t-protected">{t('testProtectedInputs')}</label>
            <input
              id="t-protected"
              className="input mono"
              value={protectedText}
              onChange={(e) => setProtectedText(e.target.value)}
            />
          </div>

          <div className="field field-full">
            <label htmlFor="t-criteria">{t('criteriaLabel')}</label>
            <textarea
              id="t-criteria"
              className="textarea"
              value={criteriaText}
              onChange={(e) => setCriteriaText(e.target.value)}
            />
          </div>

          <div className="field field-full">
            <div className="alert-box info">
              <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>
                  {t('selectedPrimary')}: {routingDecision.selectedModel ?? 'None'}
                </strong>
                <div style={{ fontSize: '0.78rem', opacity: 0.9 }}>
                  {t(`reason_${routingDecision.reasoningKey}`)}
                </div>
              </div>
            </div>
          </div>

          <div className="field field-full">
            <div
              className={`alert-box ${
                conflictResult.severity === 'safe'
                  ? 'safe'
                  : conflictResult.severity === 'conflict_block'
                    ? 'warning'
                    : 'danger'
              }`}
            >
              {conflictResult.severity === 'safe' ? (
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              ) : conflictResult.severity === 'conflict_block' ? (
                <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              ) : (
                <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              )}
              <div>
                <strong>
                  {conflictResult.severity === 'safe'
                    ? t('conflictSafe')
                    : conflictResult.severity === 'conflict_block'
                      ? t('conflictBlock')
                      : t('hardBlock')}
                </strong>
                <div className="mono" style={{ fontSize: '0.75rem', marginTop: 4 }}>
                  {conflictResult.recommendedWorktreeCmd}
                </div>
              </div>
            </div>
          </div>

          <div
            className="field-full"
            style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}
          >
            <button type="button" className="btn" onClick={onClose}>
              {t('cancelBtn')}
            </button>
            <button type="submit" className="btn btn-primary">
              {t('saveTaskBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
