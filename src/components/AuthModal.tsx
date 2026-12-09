import { useState, type FormEvent } from 'react';
import { AlertCircle, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import {
  signInEmail,
  signInGoogle,
  signUpEmail,
  startDemoSession,
  type AppUser,
} from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';

interface AuthModalProps {
  onClose: () => void;
  onAuthenticated: (user: AppUser) => void;
}

export function AuthModal({ onClose, onAuthenticated }: AuthModalProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('Developer A');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    if (!email.trim() || password.length < 6) {
      setErrorMsg('Please enter a valid email and a password of at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const user =
        mode === 'signup'
          ? await signUpEmail(email.trim(), password, displayName)
          : await signInEmail(email.trim(), password);
      onAuthenticated(user);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setErrorMsg('');
    setBusy(true);
    try {
      const user = await signInGoogle();
      onAuthenticated(user);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  }

  function handleDemo() {
    const user = startDemoSession('studio@ai-orc.dev', 'Developer A (Demo)');
    onAuthenticated(user);
    onClose();
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div className="modal-panel" style={{ maxWidth: 460 }}>
        <div className="section-header">
          <div>
            <h2 id="auth-title" className="section-title">
              {t('authModalTitle')}
            </h2>
            <p className="section-desc">{t('authModalDesc')}</p>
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

        {!isFirebaseConfigured && (
          <div className="alert-box info">
            <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{t('authFirebaseHint')}</span>
          </div>
        )}

        {errorMsg && (
          <div className="alert-box danger">
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {mode === 'signup' && (
            <div className="field">
              <label htmlFor="auth-display-name">{t('displayNameLabel')}</label>
              <input
                id="auth-display-name"
                className="input"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">{t('emailLabel')}</label>
            <input
              id="auth-email"
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="developer@studio.dev"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">{t('passwordLabel')}</label>
            <input
              id="auth-password"
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              minLength={6}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {mode === 'signup' ? t('signUp') : t('signIn')}
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" className="btn" onClick={handleGoogle} disabled={busy}>
            {t('continueWithGoogle')}
          </button>
          <button type="button" className="btn btn-emerald" onClick={handleDemo} disabled={busy}>
            <Sparkles size={15} />
            <span>{t('continueDemo')}</span>
          </button>
        </div>

        <button
          type="button"
          className="btn btn-sm"
          style={{ border: 'none', background: 'transparent', color: 'var(--accent-blue)' }}
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
        >
          {mode === 'signin' ? t('switchToSignUp') : t('switchToSignIn')}
        </button>
      </div>
    </div>
  );
}
