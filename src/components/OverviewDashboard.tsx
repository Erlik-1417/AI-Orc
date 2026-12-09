import { useMemo, useState } from 'react';
import { ArrowRight, LayoutGrid, Zap } from 'lucide-react';
import { calculateContextBudget } from '../engine/contextBudget';
import { formatQuotaStatus, formatWindowType } from '../i18n/labels';
import { useI18n } from '../i18n/useI18n';
import type { AppUser } from '../services/authService';
import type { SyncStatus } from '../services/workspaceStore';
import type { WorkspaceState } from '../types/orchestrator';
import type { NavTab } from './Sidebar';

interface OverviewDashboardProps {
  workspace: WorkspaceState;
  user: AppUser | null;
  syncStatus: SyncStatus;
  onNavigate: (tab: NavTab) => void;
  onSimulateOpusLimit: () => void;
  onSelectTask: (taskId: string) => void;
}

const SESSION_SERIES = [
  { label: 'S01', savedK: 42, rawK: 52 },
  { label: 'S02', savedK: 68, rawK: 80 },
  { label: 'S03', savedK: 26, rawK: 34 },
  { label: 'S04', savedK: 74, rawK: 86 },
  { label: 'S05', savedK: 19, rawK: 24 },
  { label: 'S06', savedK: 84, rawK: 96 },
  { label: 'S07', savedK: 39, rawK: 48 },
  { label: 'S08', savedK: 28, rawK: 35 },
  { label: 'S09', savedK: 94, rawK: 108 },
  { label: 'S10', savedK: 22, rawK: 29 },
  { label: 'S11', savedK: 36, rawK: 44 },
  { label: 'S12', savedK: 79, rawK: 91 },
  { label: 'S13', savedK: 58, rawK: 68 },
  { label: 'S14', savedK: 63, rawK: 73 },
  { label: 'S15', savedK: 88, rawK: 102 },
  { label: 'S16', savedK: 49, rawK: 58 },
];

export function OverviewDashboard({
  workspace,
  user,
  syncStatus,
  onNavigate,
  onSimulateOpusLimit,
  onSelectTask,
}: OverviewDashboardProps) {
  const { lang, t } = useI18n();
  const [selectedBarIndex, setSelectedBarIndex] = useState(14);
  const [chartMode, setChartMode] = useState<'saved' | 'raw'>('saved');

  const opus = workspace.agentQuotas.find((a) => a.id === 'claude-opus');
  const codex = workspace.agentQuotas.find((a) => a.id === 'codex');
  const geminiPro = workspace.agentQuotas.find((a) => a.id === 'gemini-pro');

  const sampleBudget = useMemo(
    () =>
      calculateContextBudget({
        projectDocsCount: workspace.protectedGlobalFiles.length + 2,
        selectedSkillsCount: 6,
        conversationTurns: 24,
        rawToolOutputKb: 165,
        modelContextWindow: 200000,
      }),
    [workspace.protectedGlobalFiles.length],
  );

  const activeTasks = workspace.tasks.filter((item) => item.status !== 'completed');
  const completedTasks = workspace.tasks.filter((item) => item.status === 'completed');
  const totalVisualEvidence = workspace.tasks.reduce(
    (sum, item) => sum + item.visualEvidence.length,
    0,
  );
  const totalLockedPaths = activeTasks.reduce((sum, item) => sum + item.writablePaths.length, 0);
  const latestCheckpoint = workspace.checkpoints[0];

  const pad2 = (n: number) => String(n).padStart(2, '0');

  const miniStats = [
    { label: lang === 'tr' ? 'Aktif Görevler' : 'Active Tasks', value: pad2(activeTasks.length) },
    {
      label: lang === 'tr' ? 'Checkpoint Devri' : 'Checkpoints',
      value: pad2(workspace.checkpoints.length),
    },
    {
      label: lang === 'tr' ? 'Korunan Belgeler' : 'Protected Docs',
      value: pad2(workspace.protectedGlobalFiles.length),
    },
    {
      label: lang === 'tr' ? 'Worktree Kilitleri' : 'Worktree Locks',
      value: pad2(totalLockedPaths),
    },
    {
      label: lang === 'tr' ? 'Görsel QA Kanıtı' : 'Visual Evidence',
      value: pad2(totalVisualEvidence),
    },
    {
      label: lang === 'tr' ? 'Tamamlanan PR' : 'Completed PRs',
      value: pad2(completedTasks.length),
    },
  ];

  const activeBar = SESSION_SERIES[selectedBarIndex] ?? SESSION_SERIES[0];
  const activeValue = chartMode === 'saved' ? activeBar.savedK : activeBar.rawK;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">{lang === 'tr' ? 'Kontrol Paneli' : 'Dashboard'}</h2>
          <div className="breadcrumb-row">
            <LayoutGrid size={13} />
            <span>AI Orchestrator</span>
            <span>»</span>
            <span style={{ color: 'var(--text-primary)' }}>
              {lang === 'tr' ? 'Kontrol Paneli' : 'Dashboard'}
            </span>
          </div>
        </div>
      </div>

      <section className="dashboard-top-grid" aria-label="Workspace Summary">
        <div className="welcome-card-shell">
          <div className="welcome-hero-canvas">
            <svg
              className="welcome-svg-bg"
              viewBox="0 0 600 280"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#081433" />
                  <stop offset="45%" stopColor="#12327a" />
                  <stop offset="100%" stopColor="#0a1f56" />
                </linearGradient>
                <radialGradient id="moonGlow" cx="52%" cy="42%" r="48%">
                  <stop offset="0%" stopColor="#7cc4ff" stopOpacity="0.65" />
                  <stop offset="45%" stopColor="#3b78ff" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#081433" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="riverGlow" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0%" stopColor="#9be2ff" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#2654c7" stopOpacity="0.15" />
                </linearGradient>
              </defs>
              <rect width="600" height="280" fill="url(#skyGrad)" />
              <rect width="600" height="280" fill="url(#moonGlow)" />
              <circle cx="96" cy="42" r="1.5" fill="#d8ecff" opacity="0.8" />
              <circle cx="178" cy="28" r="1.2" fill="#d8ecff" opacity="0.7" />
              <circle cx="430" cy="36" r="1.6" fill="#d8ecff" opacity="0.85" />
              <circle cx="522" cy="58" r="1.2" fill="#d8ecff" opacity="0.75" />
              <path
                d="M0 175 L88 112 L162 154 L245 96 L338 148 L428 102 L520 144 L600 116 L600 280 L0 280 Z"
                fill="#0b1f54"
                opacity="0.82"
              />
              <path
                d="M0 210 L118 145 L210 192 L310 132 L418 188 L512 146 L600 190 L600 280 L0 280 Z"
                fill="#07153d"
                opacity="0.92"
              />
              <path
                d="M278 158 C268 186, 336 202, 294 280 L228 280 C258 214, 240 184, 278 158 Z"
                fill="url(#riverGlow)"
              />
              <path
                d="M0 242 L150 202 L262 248 L430 198 L600 245 L600 280 L0 280 Z"
                fill="#050e2b"
              />
            </svg>

            <div className="welcome-top-glass">
              <h3 className="welcome-greeting">
                {lang === 'tr' ? 'Hoş Geldin,' : 'Welcome,'} {user?.displayName ?? 'Developer A'}
              </h3>
              <div className="welcome-meta-row">
                <span>
                  {lang === 'tr'
                    ? 'Ajan değişebilir; rol ve yazma sınırı değişmez.'
                    : 'Agents swap freely; roles and write bounds stay locked.'}
                </span>
                <span className="welcome-status-badge">
                  {syncStatus === 'synced_cloud'
                    ? t('cloudSynced')
                    : lang === 'tr'
                      ? 'Aktif Stüdyo'
                      : 'Active Studio'}
                </span>
              </div>
            </div>

            <div className="welcome-bottom-lavender">
              <p className="welcome-bottom-text">
                {lang === 'tr'
                  ? 'Claude Opus kotası dolduğunda checkpoint alıp rolü bozmadan otomatik yedek ajana devri şimdi test et.'
                  : 'Test automatic role-preserving checkpoint handoff when Claude Opus reaches its 5-hour quota window.'}
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-dark-pill"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
                  onClick={onSimulateOpusLimit}
                >
                  <Zap size={13} style={{ color: '#facc15' }} />
                  <span>{t('simulateOpusLimit')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="kpi-quad-grid">
          <article className="big-metric-card">
            <span className="big-metric-label">{t('kpiOpusQuota')}</span>
            <span
              className="big-metric-value"
              style={{
                color:
                  (opus?.remainingPercent ?? 0) <= 5 ? 'var(--accent-rose)' : 'var(--text-primary)',
              }}
            >
              {opus?.remainingPercent ?? 0}%
            </span>
            <span className="big-metric-sub">
              {formatWindowType(opus?.windowType ?? '5h_rolling', lang)} •{' '}
              {formatQuotaStatus(opus?.status ?? 'healthy', lang)}
            </span>
          </article>

          <article className="big-metric-card">
            <span className="big-metric-label">
              {lang === 'tr' ? 'Codex CLI Kotası' : 'Codex CLI Quota'}
            </span>
            <span className="big-metric-value">{codex?.remainingPercent ?? 0}%</span>
            <span className="big-metric-sub">
              {formatWindowType(codex?.windowType ?? '5h_rolling', lang)} •{' '}
              {formatQuotaStatus(codex?.status ?? 'healthy', lang)}
            </span>
          </article>

          <article className="big-metric-card">
            <span className="big-metric-label">
              {lang === 'tr' ? 'Tasarruf Edilen Token' : 'Tokens Saved / Session'}
            </span>
            <span className="big-metric-value">{sampleBudget.tokensSaved.toLocaleString()}</span>
            <span className="big-metric-sub" style={{ color: 'var(--accent-emerald)' }}>
              -{sampleBudget.savingsPercent}% ({sampleBudget.opusSessionMultiplier}x Opus)
            </span>
          </article>

          <article className="big-metric-card">
            <span className="big-metric-label">Gemini Pro (Antigravity)</span>
            <span className="big-metric-value">{geminiPro?.remainingPercent ?? 0}%</span>
            <span className="big-metric-sub">
              {formatWindowType(geminiPro?.windowType ?? 'daily_rpd', lang)} • 1.500 RPD
            </span>
          </article>
        </div>
      </section>

      <section className="gloss-strip-shell" aria-label="Orchestration Counters">
        {miniStats.map((stat) => (
          <div key={stat.label} className="gloss-mini-tile">
            <span className="gloss-tile-label">{stat.label}</span>
            <span className="gloss-tile-val mono">{stat.value}</span>
          </div>
        ))}
      </section>

      <section className="feature-gradient-grid" aria-label="Quick Studio Shortcuts">
        <article className="gradient-feature-card gradient-plum">
          <div>
            <h3 className="gradient-card-title">
              {lang === 'tr'
                ? 'Aktif Model Router & Son Devir'
                : 'Active Model Router & Latest Handoff'}
            </h3>
            <p className="gradient-card-sub">
              {latestCheckpoint
                ? `${latestCheckpoint.taskCode}: ${latestCheckpoint.fromModel} → ${latestCheckpoint.toModel} (${latestCheckpoint.preservedRole}, Stage ${latestCheckpoint.stageAtHandoff}/9)`
                : lang === 'tr'
                  ? 'Kota dolduğunda checkpoint ile kesintisiz ajan devri hazır.'
                  : 'Ready for zero-loss checkpoint handoff on quota exhaustion.'}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: '0.78rem', color: 'rgba(229,233,255,0.72)' }}>
              {latestCheckpoint
                ? latestCheckpoint.reason
                : lang === 'tr'
                  ? 'Deterministik puanlama matrisini canlı test edin.'
                  : 'Inspect the deterministic scoring matrix live.'}
            </span>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="gradient-card-action"
                onClick={() => onNavigate('quotas')}
              >
                <span>{t('navQuotas')}</span>
                <ArrowRight size={14} />
              </button>
              {latestCheckpoint && (
                <button
                  type="button"
                  className="gradient-card-action"
                  onClick={() => onSelectTask(latestCheckpoint.taskId)}
                >
                  <span className="mono">{latestCheckpoint.taskCode}</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </div>
        </article>

        <article className="gradient-feature-card gradient-teal">
          <div>
            <h3 className="gradient-card-title">
              {lang === 'tr'
                ? 'Algoritma Stüdyosu & Çakışma Koruması'
                : 'Algorithm Studio & Conflict Guard'}
            </h3>
            <p className="gradient-card-sub">
              {lang === 'tr'
                ? '4 çekirdek algoritmanın amacı, matematiksel mantığı ve son kullanıcıya ölçülebilir faydaları.'
                : 'Interactive visual guide covering purpose, decision logic, and measurable benefits of all 4 core algorithms.'}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: '0.78rem', color: 'rgba(229,233,255,0.72)' }}>
              {lang === 'tr'
                ? 'Canlı token tasarruf simülatörünü ve Git worktree dosya kilidi testini hemen dene.'
                : 'Run the live token savings simulator and Git worktree path-lock checks.'}
            </span>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="gradient-card-action"
                onClick={() => onNavigate('algorithms')}
              >
                <span>{t('navAlgorithms')}</span>
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="gradient-card-action"
                onClick={() => onNavigate('conflicts')}
              >
                <span>{t('navConflicts')}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </article>
      </section>

      <section className="card chart-card" aria-label="Token Savings Analytics">
        <div className="section-header">
          <div>
            <h3 className="section-title">
              {lang === 'tr'
                ? 'Oturum Bazlı Token Tasarrufu (K)'
                : 'Session Token Savings Overview (K)'}
            </h3>
            <p className="section-desc">
              {lang === 'tr'
                ? `Seçili oturum ${activeBar.label}: Checkpoint aktarımı ile ${activeBar.savedK}k token korundu (Ham maliyet: ${activeBar.rawK}k).`
                : `Selected ${activeBar.label}: Saved ${activeBar.savedK}k tokens via Checkpoint handoff (Raw cost: ${activeBar.rawK}k).`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className={`btn btn-sm ${chartMode === 'saved' ? 'btn-primary' : ''}`}
              onClick={() => setChartMode('saved')}
            >
              {lang === 'tr' ? 'Tasarruf (K)' : 'Saved (K)'}
            </button>
            <button
              type="button"
              className={`btn btn-sm ${chartMode === 'raw' ? 'btn-primary' : ''}`}
              onClick={() => setChartMode('raw')}
            >
              {lang === 'tr' ? 'Ham Bağlam (K)' : 'Raw Baseline (K)'}
            </button>
          </div>
        </div>

        <div className="chart-stage">
          <div className="chart-y-axis mono" aria-hidden="true">
            <span>120k</span>
            <span>90k</span>
            <span>60k</span>
            <span>30k</span>
            <span>0</span>
          </div>

          <div className="chart-bars-wrap" role="list">
            {SESSION_SERIES.map((item, idx) => {
              const val = chartMode === 'saved' ? item.savedK : item.rawK;
              const heightPct = Math.max(10, Math.min(100, Math.round((val / 120) * 100)));
              const isSelected = idx === selectedBarIndex;
              return (
                <button
                  key={item.label}
                  type="button"
                  role="listitem"
                  className={`chart-bar-col ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedBarIndex(idx)}
                  onMouseEnter={() => setSelectedBarIndex(idx)}
                  aria-label={`${item.label}: ${val}k tokens`}
                >
                  {isSelected && <span className="chart-bar-tooltip mono">{activeValue}k</span>}
                  <span className="chart-bar-pill" style={{ height: `${heightPct}%` }} />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
