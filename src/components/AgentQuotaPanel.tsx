import { useMemo, useState } from 'react';
import { Cpu, RotateCcw, ShieldCheck, Zap } from 'lucide-react';
import { routeTaskToModel } from '../engine/modelRouter';
import { formatCapabilityLabel, formatDisqualificationReason } from '../i18n/labels';
import { useI18n } from '../i18n/useI18n';
import type {
  AgentModelId,
  AgentQuotaProfile,
  AgentRole,
  TaskCapability,
  TaskComplexity,
} from '../types/orchestrator';

interface AgentQuotaPanelProps {
  agents: AgentQuotaProfile[];
  onChangeQuota: (modelId: AgentModelId, remainingPercent: number) => void;
  onResetQuotas: () => void;
}

const CAPABILITIES: TaskCapability[] = [
  'blender_mcp',
  'unity_cs',
  'deep_research',
  'vision_qa',
  'architecture',
  'code_review',
];

export function AgentQuotaPanel({ agents, onChangeQuota, onResetQuotas }: AgentQuotaPanelProps) {
  const { lang, t } = useI18n();
  const [role, setRole] = useState<AgentRole>('Director');
  const [complexity, setComplexity] = useState<TaskComplexity>('medium');
  const [selectedCaps, setSelectedCaps] = useState<TaskCapability[]>([
    'architecture',
    'code_review',
  ]);

  const decision = useMemo(
    () =>
      routeTaskToModel(
        {
          role,
          complexity,
          requiredCapabilities: selectedCaps,
        },
        agents,
      ),
    [role, complexity, selectedCaps, agents],
  );

  function toggleCap(cap: TaskCapability) {
    setSelectedCaps((prev) =>
      prev.includes(cap) ? prev.filter((item) => item !== cap) : [...prev, cap],
    );
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{t('quotaPanelTitle')}</h2>
          <p className="section-desc">{t('quotaPanelDesc')}</p>
        </div>
        <button type="button" className="btn btn-sm" onClick={onResetQuotas}>
          <RotateCcw size={14} />
          <span>{t('resetQuotas')}</span>
        </button>
      </div>

      <div className="grid-2">
        {agents.map((agent) => (
          <article
            key={agent.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div className="task-meta-row">
              <div>
                <strong style={{ fontSize: '0.96rem' }}>{agent.name}</strong>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {agent.provider}
                </div>
              </div>
              <span
                className={`pill ${
                  agent.status === 'healthy'
                    ? 'pill-emerald'
                    : agent.status === 'warning'
                      ? 'pill-amber'
                      : 'pill-rose'
                }`}
              >
                {agent.remainingPercent}%
              </span>
            </div>

            <div className="progress-track">
              <div
                className={`progress-fill ${agent.status}`}
                style={{ width: `${agent.remainingPercent}%` }}
              />
            </div>

            <div className="field">
              <label htmlFor={`quota-${agent.id}`}>
                {t('remainingQuota')}: {agent.remainingPercent}%
              </label>
              <input
                id={`quota-${agent.id}`}
                className="slider"
                type="range"
                min={0}
                max={100}
                value={agent.remainingPercent}
                onChange={(e) => onChangeQuota(agent.id, Number(e.target.value))}
              />
            </div>

            <div className="task-meta-row">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {agent.windowType === '5h_rolling'
                  ? lang === 'tr'
                    ? '5 Saatlik Kayan Pencere'
                    : '5-Hour Rolling Window'
                  : lang === 'tr'
                    ? 'Günlük Kota Penceresi'
                    : 'Daily Request Window'}
              </span>
              <button
                type="button"
                className="btn btn-rose btn-sm"
                onClick={() => onChangeQuota(agent.id, 0)}
              >
                <Zap size={13} />
                <span>{t('drainToZero')}</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="section-header">
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Cpu size={18} />
            <span>{t('liveRouterTest')}</span>
          </h3>
          {decision.opusPreserved && (
            <span className="pill pill-emerald">
              <ShieldCheck size={13} />
              {lang === 'tr' ? 'Claude Opus Korundu' : 'Claude Opus Conserved'}
            </span>
          )}
        </div>

        <div className="form-grid">
          <div className="field">
            <label htmlFor="router-role">{t('roleLabel')}</label>
            <select
              id="router-role"
              className="select"
              value={role}
              onChange={(e) => setRole(e.target.value as AgentRole)}
            >
              <option value="Director">Director</option>
              <option value="Implementer">Implementer</option>
              <option value="Reviewer">Reviewer</option>
              <option value="VisualQA">VisualQA</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="router-comp">{t('complexityLabel')}</label>
            <select
              id="router-comp"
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
              {CAPABILITIES.map((cap) => (
                <button
                  key={cap}
                  type="button"
                  className={`chip-toggle ${selectedCaps.includes(cap) ? 'selected' : ''}`}
                  onClick={() => toggleCap(cap)}
                >
                  {formatCapabilityLabel(cap, lang)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="alert-box info">
          <Cpu size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div>
              <strong>{t('selectedPrimary')}:</strong>{' '}
              <span className="mono">{decision.selectedModel ?? 'NONE'}</span>
              {decision.fallbackOrder.length > 0 && (
                <span>
                  {' '}
                  • <strong>{t('fallbackChain')}:</strong>{' '}
                  <span className="mono">{decision.fallbackOrder.join(' → ')}</span>
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.8rem', marginTop: 4 }}>
              {t(`reason_${decision.reasoningKey}`)}
            </div>
          </div>
        </div>

        <div className="table-scroll">
          <table className="score-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Capability (0-32)</th>
                <th>Role (0-24)</th>
                <th>Quota (0-24)</th>
                <th>Cost Eff.</th>
                <th>Bonus</th>
                <th>Penalty</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {decision.breakdowns.map((row) => (
                <tr key={row.modelId}>
                  <td>
                    <strong>{row.modelName}</strong>
                    {!row.eligible && (
                      <div style={{ fontSize: '0.73rem', color: 'var(--accent-rose)' }}>
                        {formatDisqualificationReason(row.disqualificationReason, lang)}
                      </div>
                    )}
                  </td>
                  <td className="mono">{row.capabilityFit}</td>
                  <td className="mono">{row.roleAffinity}</td>
                  <td className="mono">{row.quotaHealth}</td>
                  <td className="mono">{row.costEfficiency}</td>
                  <td className="mono" style={{ color: 'var(--accent-emerald)' }}>
                    +{row.complexityBonus}
                  </td>
                  <td className="mono" style={{ color: 'var(--accent-rose)' }}>
                    -{row.limitPenalty}
                  </td>
                  <td>
                    <span
                      className={`pill mono ${
                        row.modelId === decision.selectedModel
                          ? 'pill-emerald'
                          : row.eligible
                            ? 'pill-neutral'
                            : 'pill-rose'
                      }`}
                    >
                      {row.totalScore}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
