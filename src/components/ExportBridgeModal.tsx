import { useState } from 'react';
import { Check, Copy, Download, Terminal, X } from 'lucide-react';
import {
  buildEnglishAgentPrompt,
  buildLocalCliBridgeCommands,
  buildTaskSchemaJson,
} from '../engine/exporters';
import { useI18n } from '../i18n/useI18n';
import type { AgentQuotaProfile, CheckpointRecord, OrchestratorTask } from '../types/orchestrator';

interface ExportBridgeModalProps {
  task: OrchestratorTask;
  agent?: AgentQuotaProfile;
  latestCheckpoint?: CheckpointRecord;
  onClose: () => void;
}

export function ExportBridgeModal({
  task,
  agent,
  latestCheckpoint,
  onClose,
}: ExportBridgeModalProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'json' | 'prompt' | 'cli'>('json');
  const [copied, setCopied] = useState(false);

  const jsonContent = buildTaskSchemaJson(task);
  const promptContent = buildEnglishAgentPrompt(task, latestCheckpoint);
  const cliContent = buildLocalCliBridgeCommands(task, agent);

  const currentContent =
    activeTab === 'json' ? jsonContent : activeTab === 'prompt' ? promptContent : cliContent;

  const fileName =
    activeTab === 'json'
      ? `${task.taskCode.toLowerCase()}-task.json`
      : activeTab === 'prompt'
        ? `${task.taskCode.toLowerCase()}-prompt.md`
        : `${task.taskCode.toLowerCase()}-bridge.sh`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(currentContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleDownload() {
    const blob = new Blob([currentContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="export-title">
      <div className="modal-panel" style={{ maxWidth: 760 }}>
        <div className="section-header">
          <div>
            <h2 id="export-title" className="section-title" style={{ display: 'flex', gap: 8 }}>
              <Terminal size={20} />
              <span>
                {t('exportTitle')} — {task.taskCode}
              </span>
            </h2>
            <p className="section-desc">{task.title}</p>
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

        <div className="tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'json'}
            className={`tab-btn ${activeTab === 'json' ? 'active' : ''}`}
            onClick={() => setActiveTab('json')}
          >
            {t('tabTaskJson')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'prompt'}
            className={`tab-btn ${activeTab === 'prompt' ? 'active' : ''}`}
            onClick={() => setActiveTab('prompt')}
          >
            {t('tabPromptMd')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cli'}
            className={`tab-btn ${activeTab === 'cli' ? 'active' : ''}`}
            onClick={() => setActiveTab('cli')}
          >
            {t('tabCliBridge')}
          </button>
        </div>

        <pre className="code-block" style={{ maxHeight: 380 }}>
          {currentContent}
        </pre>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <button type="button" className="btn" onClick={handleDownload}>
            <Download size={15} />
            <span>{t('downloadBtn')}</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? t('copiedBtn') : t('copyBtn')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
