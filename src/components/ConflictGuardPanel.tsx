import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, GitBranch, Lock, ShieldAlert } from 'lucide-react';
import { evaluateFileConflicts } from '../engine/conflictGuard';
import { formatConflictType } from '../i18n/labels';
import { useI18n } from '../i18n/useI18n';
import type { OrchestratorTask } from '../types/orchestrator';

interface ConflictGuardPanelProps {
  tasks: OrchestratorTask[];
  globalProtectedFiles: string[];
}

export function ConflictGuardPanel({ tasks, globalProtectedFiles }: ConflictGuardPanelProps) {
  const { lang, t } = useI18n();
  const [branch, setBranch] = useState('feat/sys-215-audio-reverb');
  const [writableInput, setWritableInput] = useState('Assets/Scripts/Audio/*');
  const [protectedInput, setProtectedInput] = useState('PROJECT_STATUS.md');

  const result = useMemo(
    () =>
      evaluateFileConflicts({
        taskCode: 'TEST-LOCK',
        branch,
        writablePaths: writableInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        protectedInputs: protectedInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        globalProtectedFiles,
        existingTasks: tasks,
      }),
    [branch, writableInput, protectedInput, globalProtectedFiles, tasks],
  );

  function loadPreset(preset: 'safe' | 'overlap' | 'hard') {
    if (preset === 'safe') {
      setBranch('feat/sys-215-audio-reverb');
      setWritableInput('Assets/Scripts/Audio/*');
      setProtectedInput('PROJECT_STATUS.md');
    } else if (preset === 'overlap') {
      setBranch('feat/sys-299-camera-shake');
      setWritableInput('Assets/Scripts/Camera/CameraShake.cs');
      setProtectedInput('PROJECT_STATUS.md');
    } else {
      setBranch('main');
      setWritableInput('PROJECT_STATUS.md, Assets/Art/Environments/Courtyard/archway.fbx');
      setProtectedInput('ART_DIRECTION.md');
    }
  }

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{t('conflictTitle')}</h2>
          <p className="section-desc">{t('conflictDesc')}</p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-emerald btn-sm"
            onClick={() => loadPreset('safe')}
          >
            Preset: Safe Path
          </button>
          <button
            type="button"
            className="btn btn-amber btn-sm"
            onClick={() => loadPreset('overlap')}
          >
            Preset: Camera Overlap
          </button>
          <button type="button" className="btn btn-rose btn-sm" onClick={() => loadPreset('hard')}>
            Preset: Main + Protected
          </button>
        </div>
      </div>

      <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="cg-branch">{t('testBranch')}</label>
            <input
              id="cg-branch"
              className="input mono"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="cg-protected">{t('testProtectedInputs')}</label>
            <input
              id="cg-protected"
              className="input mono"
              value={protectedInput}
              onChange={(e) => setProtectedInput(e.target.value)}
            />
          </div>
          <div className="field field-full">
            <label htmlFor="cg-writable">{t('testWritablePaths')}</label>
            <input
              id="cg-writable"
              className="input mono"
              value={writableInput}
              onChange={(e) => setWritableInput(e.target.value)}
            />
          </div>
        </div>

        <div
          className={`alert-box ${
            result.severity === 'safe'
              ? 'safe'
              : result.severity === 'conflict_block'
                ? 'warning'
                : 'danger'
          }`}
        >
          {result.severity === 'safe' ? (
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          ) : result.severity === 'conflict_block' ? (
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          ) : (
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <strong>
              {result.severity === 'safe'
                ? t('conflictSafe')
                : result.severity === 'conflict_block'
                  ? t('conflictBlock')
                  : t('hardBlock')}
            </strong>
            {result.conflicts.map((conflict, idx) => (
              <div key={`${conflict.type}-${idx}`} style={{ fontSize: '0.78rem' }}>
                <strong>{formatConflictType(conflict.type, lang)}:</strong>{' '}
                <span className="mono">
                  {conflict.path}
                  {conflict.conflictingPath ? ` ↔ ${conflict.conflictingPath}` : ''}
                </span>
                {conflict.conflictingTaskCode
                  ? ` (${conflict.conflictingTaskCode} / ${conflict.conflictingDeveloper})`
                  : ''}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>
            {t('recommendedWorktree')}
          </div>
          <pre className="code-block">{result.recommendedWorktreeCmd}</pre>
        </div>
      </article>

      <article className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={17} />
          <span>{t('activeFileLocks')}</span>
        </h3>

        <div className="table-scroll">
          <table className="score-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Developer</th>
                <th>Agent</th>
                <th>Branch</th>
                <th>Locked Writable Paths</th>
              </tr>
            </thead>
            <tbody>
              {tasks
                .filter((task) => task.status !== 'completed')
                .map((task) => (
                  <tr key={task.id}>
                    <td className="mono">{task.taskCode}</td>
                    <td>{task.developerRole}</td>
                    <td>
                      <span className="pill pill-blue mono">{task.assignedModel}</span>
                    </td>
                    <td className="mono">
                      <GitBranch size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {task.branch}
                    </td>
                    <td className="mono" style={{ fontSize: '0.76rem' }}>
                      {task.writablePaths.join(', ')}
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
