import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  isDemo: boolean;
}

const DEMO_USER_KEY = 'ai-orc-demo-user-v1';

function mapFirebaseUser(user: User): AppUser {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? user.email?.split('@')[0] ?? 'Developer',
    isDemo: false,
  };
}

export function getStoredDemoUser(): AppUser | null {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppUser;
  } catch {
    return null;
  }
}

export function startDemoSession(
  email = 'studio@ai-orc.dev',
  displayName = 'Developer A',
): AppUser {
  const demoUser: AppUser = {
    uid: 'demo-local-studio',
    email,
    displayName,
    isDemo: true,
  };
  localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
  return demoUser;
}

export function clearDemoSession(): void {
  localStorage.removeItem(DEMO_USER_KEY);
}

export function subscribeAuth(callback: (user: AppUser | null) => void): () => void {
  if (!isFirebaseConfigured || !auth) {
    callback(getStoredDemoUser());
    return () => {};
  }

  return onAuthStateChanged(auth, (fbUser) => {
    if (fbUser) {
      clearDemoSession();
      callback(mapFirebaseUser(fbUser));
    } else {
      callback(getStoredDemoUser());
    }
  });
}

export async function signInEmail(email: string, password: string): Promise<AppUser> {
  if (!isFirebaseConfigured || !auth) {
    return startDemoSession(email, email.split('@')[0] || 'Developer A');
  }
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return mapFirebaseUser(cred.user);
}

export async function signUpEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<AppUser> {
  if (!isFirebaseConfigured || !auth) {
    return startDemoSession(email, displayName || email.split('@')[0] || 'Developer A');
  }
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim() });
  }
  return {
    uid: cred.user.uid,
    email: cred.user.email ?? email,
    displayName: displayName.trim() || cred.user.email?.split('@')[0] || 'Developer',
    isDemo: false,
  };
}

export async function signInGoogle(): Promise<AppUser> {
  if (!isFirebaseConfigured || !auth) {
    return startDemoSession('google-demo@ai-orc.dev', 'Studio Architect');
  }
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return mapFirebaseUser(cred.user);
}

export async function signOutAccount(): Promise<void> {
  clearDemoSession();
  if (isFirebaseConfigured && auth && auth.currentUser) {
    await signOut(auth);
  }
}
