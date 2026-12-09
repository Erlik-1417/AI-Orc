import {
  Bell,
  ChevronDown,
  Globe,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type { AppUser } from '../services/authService';
import type { ThemeMode } from '../types/orchestrator';

interface TopBarProps {
  projectName: string;
  user: AppUser | null;
  theme: ThemeMode;
  checkpointCount: number;
  sidebarCollapsed: boolean;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onOpenCreateTask: () => void;
  onOpenAlgorithms: () => void;
  onOpenQuotas: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export function TopBar({
  projectName,
  user,
  theme,
  checkpointCount,
  sidebarCollapsed,
  onToggleTheme,
  onToggleSidebar,
  onOpenCreateTask,
  onOpenAlgorithms,
  onOpenQuotas,
  onOpenAuth,
  onSignOut,
}: TopBarProps) {
  const { lang, toggleLang, t } = useI18n();
  const initials = (user?.displayName ?? 'DA')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className={`topbar-menu-btn ${sidebarCollapsed ? 'visible-desktop' : ''}`}
          onClick={onToggleSidebar}
          aria-label="Open Navigation"
          title="Menüyü Aç"
        >
          <Menu size={16} />
        </button>
        <span
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            fontWeight: 500,
          }}
        >
          {projectName}
        </span>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="topbar-icon-circle"
          onClick={onToggleTheme}
          aria-label="Toggle Color Theme"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <button type="button" className="topbar-cta" onClick={onOpenCreateTask}>
          <Plus size={15} />
          <span>{t('newTaskBtn')}</span>
          <ChevronDown size={14} />
        </button>

        <button
          type="button"
          className="btn btn-sm"
          style={{ borderRadius: 999, padding: '6px 11px' }}
          onClick={toggleLang}
          aria-label="Toggle Language"
        >
          <Globe size={13} />
          <span>{lang.toUpperCase()}</span>
        </button>

        <button
          type="button"
          className="topbar-icon-circle"
          onClick={onOpenAlgorithms}
          aria-label={t('navAlgorithms')}
          title={t('navAlgorithms')}
        >
          <Sparkles size={15} />
        </button>

        <button
          type="button"
          className="topbar-icon-circle"
          style={{ position: 'relative' }}
          onClick={onOpenQuotas}
          aria-label={t('recentHandoffs')}
          title={t('recentHandoffs')}
        >
          <Bell size={15} />
          {checkpointCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: -2,
                right: -2,
                width: 15,
                height: 15,
                borderRadius: '50%',
                background: 'var(--accent-blue)',
                color: '#fff',
                fontSize: '0.62rem',
                fontWeight: 700,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {checkpointCount}
            </span>
          )}
        </button>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="avatar-btn"
              onClick={onOpenAuth}
              title={user.displayName}
              aria-label={user.displayName}
            >
              {initials}
            </button>
            <button
              type="button"
              className="topbar-icon-circle"
              onClick={onSignOut}
              aria-label={t('signOut')}
              title={t('signOut')}
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-sm"
            style={{ borderRadius: 999 }}
            onClick={onOpenAuth}
          >
            <LogIn size={14} />
            <span>{t('signIn')}</span>
          </button>
        )}
      </div>
    </header>
  );
}
