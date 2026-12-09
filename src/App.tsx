import { useCallback, useEffect, useMemo, useState } from 'react';
import { AgentQuotaPanel } from './components/AgentQuotaPanel';
import { AlgorithmStudio } from './components/AlgorithmStudio';
import { AuthModal } from './components/AuthModal';
import { ConflictGuardPanel } from './components/ConflictGuardPanel';
import { ExportBridgeModal } from './components/ExportBridgeModal';
import { OverviewDashboard } from './components/OverviewDashboard';
import { Sidebar, type NavTab } from './components/Sidebar';
import { TaskBoard } from './components/TaskBoard';
import { TaskInspectorDrawer } from './components/TaskInspectorDrawer';
import { TaskModal } from './components/TaskModal';
import { TopBar } from './components/TopBar';
import { createDefaultAgents, createSeedWorkspace } from './data/seedData';
import { deriveQuotaStatus } from './engine/modelRouter';
import { advanceTaskStage, executeQuotaHandoff } from './engine/workflowMachine';
import { useI18n } from './i18n/useI18n';
import { signOutAccount, subscribeAuth, type AppUser } from './services/authService';
import {
  loadLocalWorkspace,
  persistWorkspace,
  subscribeWorkspace,
  type SyncStatus,
} from './services/workspaceStore';
import type {
  AgentModelId,
  OrchestratorTask,
  ThemeMode,
  WorkspaceState,
} from './types/orchestrator';

const THEME_KEY = 'ai-orc-theme-v1';

export default function App() {
  const { lang, t } = useI18n();
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });
  const [user, setUser] = useState<AppUser | null>(null);
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadLocalWorkspace());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local_demo');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [inspectedTaskId, setInspectedTaskId] = useState<string | null>(null);
  const [exportedTaskId, setExportedTaskId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const unsub = subscribeAuth((nextUser) => {
      setUser(nextUser);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsub = subscribeWorkspace(user, (nextState, status) => {
      setWorkspace(nextState);
      setSyncStatus(status);
    });
    return unsub;
  }, [user]);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    window.setTimeout(() => {
      setToastMsg((current) => (current === message ? null : current));
    }, 3600);
  }, []);

  const commitWorkspace = useCallback(
    async (updater: (prev: WorkspaceState) => WorkspaceState) => {
      let nextState: WorkspaceState | null = null;
      setWorkspace((prev) => {
        nextState = updater(prev);
        return nextState;
      });
      if (nextState) {
        setSyncStatus('saving');
        const nextStatus = await persistWorkspace(user, nextState);
        setSyncStatus(nextStatus);
      }
    },
    [user],
  );

  const inspectedTask = useMemo(
    () => workspace.tasks.find((task) => task.id === inspectedTaskId) ?? null,
    [workspace.tasks, inspectedTaskId],
  );

  const exportedTask = useMemo(
    () => workspace.tasks.find((task) => task.id === exportedTaskId) ?? null,
    [workspace.tasks, exportedTaskId],
  );

  const handleCreateTask = useCallback(
    (task: OrchestratorTask) => {
      void commitWorkspace((prev) => ({
        ...prev,
        tasks: [task, ...prev.tasks],
      }));
      setActiveTab('tasks');
      showToast(`${task.taskCode} -> ${task.assignedModel}`);
    },
    [commitWorkspace, showToast],
  );

  const handleUpdateTask = useCallback(
    (updated: OrchestratorTask) => {
      void commitWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.map((item) => (item.id === updated.id ? updated : item)),
      }));
    },
    [commitWorkspace],
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      if (inspectedTaskId === taskId) setInspectedTaskId(null);
      if (exportedTaskId === taskId) setExportedTaskId(null);
      void commitWorkspace((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((item) => item.id !== taskId),
      }));
    },
    [commitWorkspace, inspectedTaskId, exportedTaskId],
  );

  const handleAdvanceStage = useCallback(
    (task: OrchestratorTask) => {
      const { task: nextTask, validation } = advanceTaskStage(task);
      if (!validation.allowed && validation.blockingReasonKey) {
        showToast(t(`block_${validation.blockingReasonKey}`));
        return;
      }
      handleUpdateTask(nextTask);
      showToast(`${nextTask.taskCode} -> Stage ${nextTask.stage}/9`);
    },
    [handleUpdateTask, showToast, t],
  );

  const handleTriggerHandoff = useCallback(
    (task: OrchestratorTask) => {
      const drainedAgents = workspace.agentQuotas.map((agent) =>
        agent.id === task.assignedModel
          ? { ...agent, remainingPercent: 0, status: deriveQuotaStatus(0) }
          : agent,
      );

      const handoff = executeQuotaHandoff(
        task,
        drainedAgents,
        `${task.assignedModel} quota limit reached at Stage ${task.stage}; automatic role-preserving handoff executed.`,
      );

      void commitWorkspace((prev) => ({
        ...prev,
        agentQuotas: drainedAgents,
        tasks: prev.tasks.map((item) => (item.id === task.id ? handoff.updatedTask : item)),
        checkpoints: handoff.checkpoint
          ? [handoff.checkpoint, ...prev.checkpoints]
          : prev.checkpoints,
      }));

      if (handoff.success && handoff.checkpoint) {
        showToast(
          `${task.taskCode}: ${handoff.checkpoint.fromModel} → ${handoff.checkpoint.toModel} (${task.agentRole} preserved)`,
        );
      } else {
        showToast(
          lang === 'tr'
            ? `${task.taskCode}: Kota nedeniyle duraklatıldı (uygun yedek ajan yok)`
            : `${task.taskCode}: Paused on quota limit (no eligible fallback agent)`,
        );
      }
    },
    [workspace.agentQuotas, commitWorkspace, showToast, lang],
  );

  const handleSimulateOpusLimit = useCallback(() => {
    const opusTask = workspace.tasks.find(
      (task) => task.assignedModel === 'claude-opus' && task.status !== 'completed',
    );
    if (opusTask) {
      handleTriggerHandoff(opusTask);
      return;
    }

    const firstActive = workspace.tasks.find((task) => task.status !== 'completed');
    if (firstActive) {
      handleTriggerHandoff(firstActive);
    }
  }, [workspace.tasks, handleTriggerHandoff]);

  const handleChangeQuota = useCallback(
    (modelId: AgentModelId, remainingPercent: number) => {
      void commitWorkspace((prev) => ({
        ...prev,
        agentQuotas: prev.agentQuotas.map((agent) =>
          agent.id === modelId
            ? {
                ...agent,
                remainingPercent,
                status: deriveQuotaStatus(remainingPercent),
              }
            : agent,
        ),
      }));
    },
    [commitWorkspace],
  );

  const handleResetQuotas = useCallback(() => {
    void commitWorkspace((prev) => ({
      ...prev,
      agentQuotas: createDefaultAgents(),
    }));
    showToast('Agent quotas restored to baseline.');
  }, [commitWorkspace, showToast]);

  const handleResetSeed = useCallback(() => {
    const fresh = createSeedWorkspace();
    void commitWorkspace(() => fresh);
    showToast('Unity + Blender studio scenario loaded.');
  }, [commitWorkspace, showToast]);

  const handleSignOut = useCallback(async () => {
    await signOutAccount();
    setUser(null);
    showToast('Signed out.');
  }, [showToast]);

  const handleSelectTaskFromNav = useCallback((taskId: string) => {
    setInspectedTaskId(taskId);
    setActiveTab('tasks');
  }, []);

  const handleToggleSidebar = useCallback(() => {
    if (window.innerWidth <= 860) {
      setMobileNavOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  }, []);

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        tasks={workspace.tasks}
        agentQuotas={workspace.agentQuotas}
        checkpointCount={workspace.checkpoints.length}
        syncStatus={syncStatus}
        onSelectTask={handleSelectTaskFromNav}
        onSimulateOpusLimit={handleSimulateOpusLimit}
        onResetSeed={handleResetSeed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="main-column">
        <TopBar
          projectName={workspace.projectName}
          user={user}
          theme={theme}
          checkpointCount={workspace.checkpoints.length}
          sidebarCollapsed={sidebarCollapsed}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onToggleSidebar={handleToggleSidebar}
          onOpenCreateTask={() => setCreateTaskOpen(true)}
          onOpenAlgorithms={() => setActiveTab('algorithms')}
          onOpenQuotas={() => setActiveTab('quotas')}
          onOpenAuth={() => setAuthModalOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className="content-area">
          {activeTab === 'overview' && (
            <OverviewDashboard
              workspace={workspace}
              user={user}
              syncStatus={syncStatus}
              onNavigate={setActiveTab}
              onSimulateOpusLimit={handleSimulateOpusLimit}
              onSelectTask={handleSelectTaskFromNav}
            />
          )}

          {activeTab === 'tasks' && (
            <TaskBoard
              tasks={workspace.tasks}
              onInspect={(task) => setInspectedTaskId(task.id)}
              onExport={(task) => setExportedTaskId(task.id)}
              onTriggerHandoff={handleTriggerHandoff}
              onDelete={handleDeleteTask}
            />
          )}

          {activeTab === 'quotas' && (
            <AgentQuotaPanel
              agents={workspace.agentQuotas}
              onChangeQuota={handleChangeQuota}
              onResetQuotas={handleResetQuotas}
            />
          )}

          {activeTab === 'conflicts' && (
            <ConflictGuardPanel
              tasks={workspace.tasks}
              globalProtectedFiles={workspace.protectedGlobalFiles}
            />
          )}

          {activeTab === 'algorithms' && <AlgorithmStudio onNavigate={setActiveTab} />}
        </main>

        <footer className="app-footer">
          <span>{t('footerNote')}</span>
          <span className="mono">v1.0.0 • React 19 + TS + Vite + Firebase</span>
        </footer>
      </div>

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={(signedInUser) => {
            setUser(signedInUser);
            showToast(`Welcome, ${signedInUser.displayName}`);
          }}
        />
      )}

      {createTaskOpen && (
        <TaskModal
          agents={workspace.agentQuotas}
          existingTasks={workspace.tasks}
          globalProtectedFiles={workspace.protectedGlobalFiles}
          onClose={() => setCreateTaskOpen(false)}
          onCreate={handleCreateTask}
        />
      )}

      {inspectedTask && (
        <TaskInspectorDrawer
          task={inspectedTask}
          onClose={() => setInspectedTaskId(null)}
          onUpdateTask={handleUpdateTask}
          onAdvanceStage={handleAdvanceStage}
          onTriggerHandoff={handleTriggerHandoff}
          onOpenExport={(task) => setExportedTaskId(task.id)}
        />
      )}

      {exportedTask && (
        <ExportBridgeModal
          task={exportedTask}
          agent={workspace.agentQuotas.find((a) => a.id === exportedTask.assignedModel)}
          latestCheckpoint={workspace.checkpoints.find((c) => c.taskId === exportedTask.id)}
          onClose={() => setExportedTaskId(null)}
        />
      )}

      {toastMsg && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
