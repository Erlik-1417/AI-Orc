import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  GitBranch,
  Lock,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { canAdvanceStage, WORKFLOW_STAGES } from '../engine/workflowMachine';
import { formatEvidenceType } from '../i18n/labels';
import { useI18n } from '../i18n/useI18n';
import type { OrchestratorTask } from '../types/orchestrator';

interface TaskInspectorDrawerProps {
  task: OrchestratorTask;
  onClose: () => void;
  onUpdateTask: (updated: OrchestratorTask) => void;
  onAdvanceStage: (task: OrchestratorTask) => void;
  onTriggerHandoff: (task: OrchestratorTask) => void;
  onOpenExport: (task: OrchestratorTask) => void;
}

export function TaskInspectorDrawer({
  task,
  onClose,
  onUpdateTask,
  onAdvanceStage,
  onTriggerHandoff,
  onOpenExport,
}: TaskInspectorDrawerProps) {
  const { lang, t } = useI18n();
  const transition = canAdvanceStage(task);

  function toggleEvidence(evidenceId: string, field: 'reviewedByAgent' | 'reviewedByHuman') {
    const nextEvidence = task.visualEvidence.map((item) =>
      item.id === evidenceId ? { ...item, [field]: !item[field] } : item,
    );
    onUpdateTask({ ...task, visualEvidence: nextEvidence, updatedAt: new Date().toISOString() });
  }

  return (
    <div className="drawer-overlay" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <div className="drawer-panel">
        <div className="section-header">
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
              <span className="pill pill-neutral mono">{task.taskCode}</span>
              <span className="pill pill-violet">{task.developerRole}</span>
              <span className="pill pill-blue mono">{task.assignedModel}</span>
              <span className="pill pill-neutral">{task.agentRole}</span>
            </div>
            <h2 id="drawer-title" className="section-title">
              {task.title}
            </h2>
          </div>
          <button
            type="button"
            className="btn icon-btn"
            onClick={onClose}
            aria-label={t('closeBtn')}
          >
            <X size={16} />
          </button>
        </div>

        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          {task.scope}
        </p>

        <div
          style={{
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            paddingBottom: 14,
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!transition.allowed}
            onClick={() => onAdvanceStage(task)}
          >
            <span>{t('advanceStage')}</span>
            <ArrowRight size={14} />
          </button>
          <button
            type="button"
            className="btn btn-amber btn-sm"
            disabled={task.status === 'completed'}
            onClick={() => onTriggerHandoff(task)}
          >
            <Zap size={14} />
            <span>{t('triggerHandoff')}</span>
          </button>
          <button type="button" className="btn btn-sm" onClick={() => onOpenExport(task)}>
            <Terminal size={14} />
            <span>{t('exportBridge')}</span>
          </button>
        </div>

        {!transition.allowed && transition.blockingReasonKey && (
          <div className="alert-box warning">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{t(`block_${transition.blockingReasonKey}`)}</span>
          </div>
        )}

        <section style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '0.86rem' }}>9-Stage Orchestration Pipeline</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {WORKFLOW_STAGES.map((st) => {
              const isDone = st.stage < task.stage || task.status === 'completed';
              const isCurrent = st.stage === task.stage && task.status !== 'completed';
              return (
                <div
                  key={st.stage}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: `1px solid ${
                      isCurrent
                        ? 'var(--accent-blue)'
                        : isDone
                          ? 'rgba(16,185,129,0.4)'
                          : 'var(--border-color)'
                    }`,
                    background: isCurrent
                      ? 'var(--accent-blue-soft)'
                      : isDone
                        ? 'var(--accent-emerald-soft)'
                        : 'var(--bg-subtle)',
                    fontSize: '0.75rem',
                  }}
                >
                  <div style={{ fontWeight: 600 }}>{t(st.key)}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>{st.owner}</div>
                </div>
              );
            })}
          </div>
        </section>

        <section
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: 14,
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
          }}
        >
          <h3 style={{ margin: 0, fontSize: '0.86rem' }}>Approval & Validation Gates</h3>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
            <input
              type="checkbox"
              checked={task.humanPlanApproved}
              onChange={(e) =>
                onUpdateTask({
                  ...task,
                  humanPlanApproved: e.target.checked,
                  updatedAt: new Date().toISOString(),
                })
              }
            />
            <span>{t('gateHumanPlan')} (Stage 3)</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
            <input
              type="checkbox"
              checked={task.automatedTestsPassed}
              onChange={(e) =>
                onUpdateTask({
                  ...task,
                  automatedTestsPassed: e.target.checked,
                  updatedAt: new Date().toISOString(),
                })
              }
            />
            <span>{t('gateAutoTests')} (Stage 6)</span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem' }}>
            <input
              type="checkbox"
              checked={task.humanFinalApproved}
              onChange={(e) =>
                onUpdateTask({
                  ...task,
                  humanFinalApproved: e.target.checked,
                  updatedAt: new Date().toISOString(),
                })
              }
            />
            <span>{t('gateHumanFinal')} (Stage 9)</span>
          </label>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '0.86rem', display: 'flex', gap: 6 }}>
              <Eye size={16} />
              <span>{t('visualEvidenceTitle')}</span>
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              {t('visualEvidenceHint')}
            </p>
          </div>

          {task.visualEvidence.length === 0 ? (
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              No visual artifacts attached yet.
            </p>
          ) : (
            task.visualEvidence.map((ev) => (
              <div
                key={ev.id}
                style={{
                  padding: 12,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div className="task-meta-row">
                  <strong style={{ fontSize: '0.84rem' }}>{ev.label}</strong>
                  <span className="pill pill-neutral">{formatEvidenceType(ev.type, lang)}</span>
                </div>
                <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  {ev.path}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${ev.reviewedByAgent ? 'btn-emerald' : ''}`}
                    onClick={() => toggleEvidence(ev.id, 'reviewedByAgent')}
                  >
                    <CheckCircle2 size={13} />
                    <span>{t('agentReviewed')}</span>
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${ev.reviewedByHuman ? 'btn-emerald' : ''}`}
                    onClick={() => toggleEvidence(ev.id, 'reviewedByHuman')}
                  >
                    <CheckCircle2 size={13} />
                    <span>{t('humanApproved')}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            fontSize: '0.78rem',
          }}
        >
          <div className="algo-box">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <GitBranch size={13} /> Writable Paths
            </h4>
            <div className="mono" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {task.writablePaths.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </div>
          </div>

          <div className="algo-box">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Lock size={13} /> Protected Inputs
            </h4>
            <div className="mono" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {task.protectedInputs.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="algo-box">
          <h4>Validation & Known Limitations</h4>
          <p style={{ marginBottom: 6 }}>{task.validationResults}</p>
          {task.unperformedChecks.length > 0 && (
            <p style={{ color: 'var(--accent-amber)' }}>
              Unperformed: {task.unperformedChecks.join('; ')}
            </p>
          )}
          {task.knownLimitations.length > 0 && (
            <p style={{ marginTop: 4 }}>Limitations: {task.knownLimitations.join('; ')}</p>
          )}
        </section>
      </div>
    </div>
  );
}
