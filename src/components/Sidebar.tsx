import {
  ChevronRight,
  Cpu,
  GitBranch,
  Layers,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type { SyncStatus } from '../services/workspaceStore';
import type { AgentQuotaProfile, OrchestratorTask } from '../types/orchestrator';

export type NavTab = 'overview' | 'tasks' | 'quotas' | 'conflicts' | 'algorithms';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  tasks: OrchestratorTask[];
  agentQuotas: AgentQuotaProfile[];
  checkpointCount: number;
  syncStatus: SyncStatus;
  onSelectTask: (taskId: string) => void;
  onSimulateOpusLimit: () => void;
  onResetSeed: () => void;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  tasks,
  agentQuotas,
  checkpointCount,
  syncStatus,
  onSelectTask,
  onSimulateOpusLimit,
  onResetSeed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { lang, t } = useI18n();

  const activeTaskCount = tasks.filter((item) => item.status !== 'completed').length;

  const syncShort =
    syncStatus === 'synced_cloud'
      ? 'Firestore'
      : syncStatus === 'saving'
        ? lang === 'tr'
          ? 'Kayıt...'
          : 'Saving...'
        : syncStatus === 'error'
          ? 'Error'
          : 'Local';

  const dotClass =
    syncStatus === 'synced_cloud' ? 'cloud' : syncStatus === 'error' ? 'error' : 'local';

  return (
    <>
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main Navigation">
        <div>
          <div className="brand-row">
            <div className="brand-wordmark">
              <span>ai</span>
              <span className="brand-chevron" aria-hidden="true">
                <ChevronRight size={18} strokeWidth={3} />
              </span>
              <span>orc</span>
            </div>
            <button
              type="button"
              className="sidebar-collapse-btn"
              onClick={mobileOpen ? onCloseMobile : onToggleCollapse}
              aria-label={mobileOpen ? t('closeBtn') : 'Toggle Sidebar'}
              title={mobileOpen ? t('closeBtn') : 'Menüyü Gizle / Göster'}
            >
              {mobileOpen ? <X size={15} /> : <Menu size={15} />}
            </button>
          </div>

          <div className="nav-section-label">{lang === 'tr' ? 'AI ORKESTRASYON' : 'AI PANEL'}</div>
          <nav className="nav-list">
            <button
              type="button"
              className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => {
                onSelectTab('overview');
                onCloseMobile();
              }}
            >
              <LayoutDashboard size={16} />
              <span>{t('navOverview')}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => {
                onSelectTab('tasks');
                onCloseMobile();
              }}
            >
              <Layers size={16} />
              <span>{t('navTasks')}</span>
              <span className="nav-badge">{activeTaskCount}</span>
            </button>

            {tasks.length > 0 && (
              <div className="nav-sublist">
                {tasks.slice(0, 4).map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    className="nav-subitem"
                    onClick={() => {
                      onSelectTask(task.id);
                      onCloseMobile();
                    }}
                  >
                    <span className="mono" style={{ opacity: 0.6 }}>
                      »
                    </span>
                    <span className="mono">{task.taskCode}</span>
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {task.agentRole}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className={`nav-item ${activeTab === 'quotas' ? 'active' : ''}`}
              onClick={() => {
                onSelectTab('quotas');
                onCloseMobile();
              }}
            >
              <Cpu size={16} />
              <span>{t('navQuotas')}</span>
              <span className="nav-badge">{checkpointCount}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'conflicts' ? 'active' : ''}`}
              onClick={() => {
                onSelectTab('conflicts');
                onCloseMobile();
              }}
            >
              <GitBranch size={16} />
              <span>{t('navConflicts')}</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeTab === 'algorithms' ? 'active' : ''}`}
              onClick={() => {
                onSelectTab('algorithms');
                onCloseMobile();
              }}
            >
              <Sparkles size={16} />
              <span>{t('navAlgorithms')}</span>
            </button>
          </nav>

          <div className="nav-section-label">
            {lang === 'tr' ? 'HIZLI AKSİYONLAR' : 'STUDIO ACTIONS'}
          </div>
          <div className="nav-list">
            <button
              type="button"
              className="nav-item"
              onClick={() => {
                onSimulateOpusLimit();
                onCloseMobile();
              }}
            >
              <Zap size={16} style={{ color: 'var(--accent-amber)' }} />
              <span>{lang === 'tr' ? 'Opus Limit Simülasyonu' : 'Simulate Opus Limit'}</span>
            </button>
            <button
              type="button"
              className="nav-item"
              onClick={() => {
                onResetSeed();
                onCloseMobile();
              }}
            >
              <RotateCcw size={16} />
              <span>{lang === 'tr' ? 'Senaryoyu Sıfırla' : 'Reset Scenario'}</span>
            </button>
          </div>
        </div>

        <div className="sidebar-credits-box">
          <div className="nav-section-label" style={{ padding: 0 }}>
            {lang === 'tr' ? 'AJAN KOTALARI' : 'AI QUOTAS'}
          </div>
          <div className="sidebar-plan-pill" role="status">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className={`sync-dot ${dotClass}`} />
              <strong>{syncShort}</strong>
            </span>
            <button
              type="button"
              className="btn btn-sm"
              style={{ padding: '2px 8px', fontSize: '0.68rem', borderRadius: 7 }}
              onClick={onResetSeed}
            >
              Reset
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {agentQuotas.map((agent) => (
              <div key={agent.id} className="sidebar-credit-row">
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: 138,
                  }}
                >
                  {agent.name.split(' ')[0]} {agent.name.split(' ')[1] ?? ''}
                </span>
                <strong
                  className="mono"
                  style={{
                    color:
                      agent.status === 'exhausted'
                        ? 'var(--accent-rose)'
                        : agent.status === 'warning'
                          ? 'var(--accent-amber)'
                          : 'var(--text-primary)',
                  }}
                >
                  {agent.remainingPercent}%
                </strong>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
