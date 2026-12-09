import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { createSeedWorkspace } from '../data/seedData';
import type { WorkspaceState } from '../types/orchestrator';
import type { AppUser } from './authService';
import { db, isFirebaseConfigured } from './firebase';

const LOCAL_STORAGE_KEY = 'ai-orc-workspace-v1';

export type SyncStatus = 'synced_cloud' | 'local_demo' | 'saving' | 'error';

export function loadLocalWorkspace(): WorkspaceState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createSeedWorkspace();
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.agentQuotas)) {
      return createSeedWorkspace();
    }
    return parsed;
  } catch {
    return createSeedWorkspace();
  }
}

export function saveLocalWorkspace(state: WorkspaceState): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function subscribeWorkspace(
  user: AppUser | null,
  onData: (state: WorkspaceState, status: SyncStatus) => void,
): () => void {
  if (!user || user.isDemo || !isFirebaseConfigured || !db) {
    onData(loadLocalWorkspace(), 'local_demo');
    return () => {};
  }

  const ref = doc(db, 'users', user.uid, 'workspace', 'state');
  return onSnapshot(
    ref,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(snapshot.data() as WorkspaceState, 'synced_cloud');
      } else {
        const seed = createSeedWorkspace();
        void setDoc(ref, seed);
        onData(seed, 'synced_cloud');
      }
    },
    () => {
      onData(loadLocalWorkspace(), 'error');
    },
  );
}

export async function persistWorkspace(
  user: AppUser | null,
  state: WorkspaceState,
): Promise<SyncStatus> {
  const stamped: WorkspaceState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };

  saveLocalWorkspace(stamped);

  if (!user || user.isDemo || !isFirebaseConfigured || !db) {
    return 'local_demo';
  }

  try {
    const ref = doc(db, 'users', user.uid, 'workspace', 'state');
    await setDoc(ref, stamped, { merge: false });
    return 'synced_cloud';
  } catch {
    return 'error';
  }
}
