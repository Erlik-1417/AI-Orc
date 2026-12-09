import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, GitBranch, Terminal, Trash2, Zap } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type { DeveloperRole, OrchestratorTask, TaskStatus } from '../types/orchestrator';

interface TaskBoardProps {
  tasks: OrchestratorTask[];
  onInspect: (task: OrchestratorTask) => void;
  onExport: (task: OrchestratorTask) => void;
  onTriggerHandoff: (task: OrchestratorTask) => void;
  onDelete: (taskId: string) => void;
}

export function TaskBoard({
  tasks,
  onInspect,
  onExport,
  onTriggerHandoff,
  onDelete,
}: TaskBoardProps) {
  const { t } = useI18n();
  const [devFilter, setDevFilter] = useState<'all' | DeveloperRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (devFilter !== 'all' && task.developerRole !== devFilter) return false;
        if (statusFilter !== 'all' && task.status !== statusFilter) return false;
        return true;
      }),
    [tasks, devFilter, statusFilter],
  );

  function statusPillClass(status: TaskStatus): string {
    if (status === 'completed') return 'pill-emerald';
    if (status === 'blocked_conflict') return 'pill-rose';
    if (status === 'paused_quota') return 'pill-amber';
    return 'pill-blue';
  }

  function statusLabel(status: TaskStatus): string {
    if (status === 'completed') return t('statusCompleted');
    if (status === 'blocked_conflict') return t('statusBlockedConflict');
    if (status === 'paused_quota') return t('statusPausedQuota');
    return t('statusActive');
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{t('navTasks')}</h2>
          <p className="section-desc">
            {filteredTasks.length} / {tasks.length} • 9-Stage Gated Orchestration Lifecycle
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select
            aria-label="Filter by Developer"
            className="select"
            style={{ width: 'auto' }}
            value={devFilter}
            onChange={(e) => setDevFilter(e.target.value as 'all' | DeveloperRole)}
          >
            <option value="all">{t('allDevelopers')}</option>
            <option value="Developer A">Developer A</option>
            <option value="Developer B">Developer B</option>
          </select>

          <select
            aria-label={t('filterByStatus')}
            className="select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
          >
            <option value="all">{t('allStatuses')}</option>
            <option value="active">{t('statusActive')}</option>
            <option value="paused_quota">{t('statusPausedQuota')}</option>
            <option value="blocked_conflict">{t('statusBlockedConflict')}</option>
            <option value="completed">{t('statusCompleted')}</option>
          </select>
        </div>
      </div>

      <div className="task-list">
        {filteredTasks.map((task) => (
          <article key={task.id} className="card task-card">
            <div className="task-meta-row">
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <span className="pill pill-neutral mono">{task.taskCode}</span>
                <span className="pill pill-violet">{task.developerRole}</span>
                <span className="pill pill-neutral">{task.agentRole}</span>
              </div>
              <span className={`pill ${statusPillClass(task.status)}`}>
                {task.status === 'completed' ? (
                  <CheckCircle2 size={12} />
                ) : task.status === 'blocked_conflict' ? (
                  <AlertTriangle size={12} />
                ) : null}
                {statusLabel(task.status)}
              </span>
            </div>

            <div>
              <h3 className="task-title">{task.title}</h3>
              <p className="task-scope" style={{ marginTop: 6 }}>
                {task.scope}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="task-meta-row" style={{ fontSize: '0.76rem' }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {t('stageLabel')} {task.stage}/9
                </span>
                <span className="pill pill-blue mono">{task.assignedModel}</span>
              </div>
              <div className="stage-dots" aria-label={`Stage ${task.stage} of 9`}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((step) => (
                  <span
                    key={step}
                    className={`stage-dot ${
                      step < task.stage || task.status === 'completed'
                        ? 'done'
                        : step === task.stage
                          ? 'current'
                          : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            <div
              className="mono"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.74rem',
                color: 'var(--text-muted)',
              }}
            >
              <GitBranch size={13} />
              <span>{task.branch}</span>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onInspect(task)}
              >
                <Eye size={14} />
                <span>{t('inspectTask')}</span>
              </button>
              <button type="button" className="btn btn-sm" onClick={() => onExport(task)}>
                <Terminal size={14} />
                <span>{t('exportBridge')}</span>
              </button>
              {task.status !== 'completed' && (
                <button
                  type="button"
                  className="btn btn-amber btn-sm"
                  onClick={() => onTriggerHandoff(task)}
                  title={t('triggerHandoff')}
                >
                  <Zap size={14} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-rose btn-sm"
                style={{ marginLeft: 'auto' }}
                onClick={() => onDelete(task.id)}
                aria-label={t('deleteTask')}
              >
                <Trash2 size={14} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
