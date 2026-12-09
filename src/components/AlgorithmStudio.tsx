import { useMemo, useState } from 'react';
import { ArrowRight, Cpu, GitBranch, Layers, Sparkles } from 'lucide-react';
import { calculateContextBudget } from '../engine/contextBudget';
import { useI18n } from '../i18n/useI18n';
import type { NavTab } from './Sidebar';

interface AlgorithmStudioProps {
  onNavigate: (tab: NavTab) => void;
}

export function AlgorithmStudio({ onNavigate }: AlgorithmStudioProps) {
  const { t } = useI18n();
  const [docsCount, setDocsCount] = useState(8);
  const [skillsCount, setSkillsCount] = useState(6);
  const [turns, setTurns] = useState(24);
  const [toolKb, setToolKb] = useState(180);

  const report = useMemo(
    () =>
      calculateContextBudget({
        projectDocsCount: docsCount,
        selectedSkillsCount: skillsCount,
        conversationTurns: turns,
        rawToolOutputKb: toolKb,
        modelContextWindow: 200000,
      }),
    [docsCount, skillsCount, turns, toolKb],
  );

  const algorithms = [
    {
      id: 'algo-1',
      icon: Cpu,
      title: t('algo1Title'),
      purpose: t('algo1Purpose'),
      logic: t('algo1Logic'),
      benefit: t('algo1Benefit'),
      targetTab: 'quotas' as NavTab,
      color: 'var(--accent-blue)',
    },
    {
      id: 'algo-2',
      icon: GitBranch,
      title: t('algo2Title'),
      purpose: t('algo2Purpose'),
      logic: t('algo2Logic'),
      benefit: t('algo2Benefit'),
      targetTab: 'conflicts' as NavTab,
      color: 'var(--accent-emerald)',
    },
    {
      id: 'algo-3',
      icon: Sparkles,
      title: t('algo3Title'),
      purpose: t('algo3Purpose'),
      logic: t('algo3Logic'),
      benefit: t('algo3Benefit'),
      targetTab: 'algorithms' as NavTab,
      color: 'var(--accent-violet)',
    },
    {
      id: 'algo-4',
      icon: Layers,
      title: t('algo4Title'),
      purpose: t('algo4Purpose'),
      logic: t('algo4Logic'),
      benefit: t('algo4Benefit'),
      targetTab: 'tasks' as NavTab,
      color: 'var(--accent-amber)',
    },
  ];

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{t('studioTitle')}</h2>
          <p className="section-desc">{t('studioSubtitle')}</p>
        </div>
      </div>

      <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h3 className="section-title">End-to-End Algorithmic Architecture Flow</h3>
        <div style={{ overflowX: 'auto' }}>
          <svg
            className="pipeline-svg"
            viewBox="0 0 960 210"
            role="img"
            aria-label="AI-Orc Four Core Algorithms Pipeline Diagram"
          >
            <defs>
              <linearGradient id="nodeBlue" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.12" />
              </linearGradient>
              <linearGradient id="nodeGreen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="nodeViolet" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="nodeAmber" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1" />
              </linearGradient>
            </defs>

            <rect
              x="16"
              y="36"
              width="206"
              height="136"
              rx="14"
              fill="url(#nodeBlue)"
              stroke="#3b82f6"
              strokeWidth="1.5"
            />
            <text x="34" y="68" fill="currentColor" fontSize="14" fontWeight="700">
              1. Quota Model Router
            </text>
            <text x="34" y="92" fill="#94a3b8" fontSize="11.5">
              Role + Complexity + Quota
            </text>
            <text x="34" y="114" fill="#94a3b8" fontSize="11.5">
              Conserves Claude Opus
            </text>
            <text x="34" y="144" fill="#60a5fa" fontSize="11" fontWeight="600">
              Role stays immutable
            </text>

            <path d="M222 104 L256 104" stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />
            <polygon points="256,99 266,104 256,109" fill="#64748b" />

            <rect
              x="266"
              y="36"
              width="206"
              height="136"
              rx="14"
              fill="url(#nodeGreen)"
              stroke="#10b981"
              strokeWidth="1.5"
            />
            <text x="284" y="68" fill="currentColor" fontSize="14" fontWeight="700">
              2. Conflict Guard
            </text>
            <text x="284" y="92" fill="#94a3b8" fontSize="11.5">
              Glob & Prefix Path Locks
            </text>
            <text x="284" y="114" fill="#94a3b8" fontSize="11.5">
              Blocks main / protected
            </text>
            <text x="284" y="144" fill="#34d399" fontSize="11" fontWeight="600">
              Isolated Git Worktree
            </text>

            <path d="M472 104 L506 104" stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />
            <polygon points="506,99 516,104 506,109" fill="#64748b" />

            <rect
              x="516"
              y="36"
              width="206"
              height="136"
              rx="14"
              fill="url(#nodeViolet)"
              stroke="#8b5cf6"
              strokeWidth="1.5"
            />
            <text x="534" y="68" fill="currentColor" fontSize="14" fontWeight="700">
              3. Context Budget
            </text>
            <text x="534" y="92" fill="#94a3b8" fontSize="11.5">
              Role-only SKILL.md load
            </text>
            <text x="534" y="114" fill="#94a3b8" fontSize="11.5">
              Compact Checkpoint JSON
            </text>
            <text x="534" y="144" fill="#c084fc" fontSize="11" fontWeight="600">
              {report.savingsPercent}% Token Reduction
            </text>

            <path d="M722 104 L756 104" stroke="#64748b" strokeWidth="2" strokeDasharray="4 3" />
            <polygon points="756,99 766,104 756,109" fill="#64748b" />

            <rect
              x="766"
              y="36"
              width="178"
              height="136"
              rx="14"
              fill="url(#nodeAmber)"
              stroke="#f59e0b"
              strokeWidth="1.5"
            />
            <text x="784" y="68" fill="currentColor" fontSize="14" fontWeight="700">
              4. 9-Stage & QA
            </text>
            <text x="784" y="92" fill="#94a3b8" fontSize="11.5">
              Human Plan & PR Gates
            </text>
            <text x="784" y="114" fill="#94a3b8" fontSize="11.5">
              Visual QA ≠ Unit Tests
            </text>
            <text x="784" y="144" fill="#fbbf24" fontSize="11" fontWeight="600">
              Verified Handoff PR
            </text>
          </svg>
        </div>
      </article>

      <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="section-header">
          <h3 className="section-title">{t('contextSimTitle')}</h3>
          <span className="pill pill-emerald">
            -{report.savingsPercent}% Tokens ({report.opusSessionMultiplier}x Opus Lifespan)
          </span>
        </div>

        <div className="grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="field">
              <label htmlFor="sim-docs">
                {t('docsCountLabel')}: <strong>{docsCount}</strong>
              </label>
              <input
                id="sim-docs"
                className="slider"
                type="range"
                min={2}
                max={16}
                value={docsCount}
                onChange={(e) => setDocsCount(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="sim-skills">
                {t('skillsCountLabel')}: <strong>{skillsCount}</strong>
              </label>
              <input
                id="sim-skills"
                className="slider"
                type="range"
                min={1}
                max={14}
                value={skillsCount}
                onChange={(e) => setSkillsCount(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="sim-turns">
                {t('turnsCountLabel')}: <strong>{turns}</strong>
              </label>
              <input
                id="sim-turns"
                className="slider"
                type="range"
                min={4}
                max={50}
                value={turns}
                onChange={(e) => setTurns(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="sim-kb">
                {t('toolOutputKbLabel')}: <strong>{toolKb} KB</strong>
              </label>
              <input
                id="sim-kb"
                className="slider"
                type="range"
                min={0}
                max={400}
                step={10}
                value={toolKb}
                onChange={(e) => setToolKb(Number(e.target.value))}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 14,
              padding: 16,
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div>
              <div className="task-meta-row" style={{ marginBottom: 6, fontSize: '0.82rem' }}>
                <span>{t('baselineTokensLabel')}</span>
                <strong className="mono" style={{ color: 'var(--accent-rose)' }}>
                  {report.baselineTokens.toLocaleString()} tokens ({report.baselineContextRatio}%)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill exhausted"
                  style={{ width: `${Math.max(8, report.baselineContextRatio)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="task-meta-row" style={{ marginBottom: 6, fontSize: '0.82rem' }}>
                <span>{t('optimizedTokensLabel')}</span>
                <strong className="mono" style={{ color: 'var(--accent-emerald)' }}>
                  {report.optimizedTokens.toLocaleString()} tokens ({report.optimizedContextRatio}%)
                </strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill healthy"
                  style={{ width: `${Math.max(4, report.optimizedContextRatio)}%` }}
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              <div className="algo-box">
                <h4>{t('savingsLabel')}</h4>
                <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-emerald)' }}>
                  {report.tokensSaved.toLocaleString()} tok
                </p>
              </div>
              <div className="algo-box">
                <h4>{t('opusLifespanLabel')}</h4>
                <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-blue)' }}>
                  {report.opusSessionMultiplier}x
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {algorithms.map((algo) => {
          const Icon = algo.icon;
          return (
            <article
              key={algo.id}
              className="card"
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div className="section-header">
                <h3
                  className="section-title"
                  style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <Icon size={18} style={{ color: algo.color }} />
                  <span>{algo.title}</span>
                </h3>
                {algo.targetTab !== 'algorithms' && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onNavigate(algo.targetTab)}
                  >
                    <span>Test Live</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>

              <div className="algo-triad">
                <div className="algo-box">
                  <h4>{t('purposeLabel')}</h4>
                  <p>{algo.purpose}</p>
                </div>
                <div className="algo-box">
                  <h4>{t('logicLabel')}</h4>
                  <p className="mono" style={{ fontSize: '0.77rem' }}>
                    {algo.logic}
                  </p>
                </div>
                <div className="algo-box">
                  <h4>{t('benefitLabel')}</h4>
                  <p>{algo.benefit}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
