import { useTranslation } from 'react-i18next';
import { Suspense, useState } from 'react';
import { Menu } from 'lucide-react';
import { AppLogo } from './AppLogo';
import { Link, useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { AccountSelect } from './AccountSelect';
import { signOut } from '../services/authService';
import { useCurrentUser } from '../hooks/authContext';
import { log } from '../lib/logger';
import { LoadingState } from './StateViews';
import { ThemeSwitcher } from './ThemeSwitcher';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguageProfileSync } from '../hooks/useLanguageProfileSync';
import { HeaderNewsTicker } from './HeaderNewsTicker';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useRealtimeSync } from '../hooks/useRealtimeSync';
import { useThemeProfileSync } from '../hooks/useThemeProfileSync';
import { useAccessStatus } from '../hooks/useSecurity';
import { BanNoticeModal } from './BanNoticeModal';
import { ShieldBan } from 'lucide-react';

function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozenOutlet] = useState(outlet);
  return frozenOutlet;
}

const PAGE_TRANSITION = { duration: 0.32, ease: [0.2, 0, 0, 1] } as const;

export function AppLayout() {
  const user = useCurrentUser();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: access } = useAccessStatus();
  const [isBanNoticeDismissed, setIsBanNoticeDismissed] = useState(false);
  const isBanned = Boolean(access?.banned);
  useKeyboardShortcuts();
  useRealtimeSync(user.id);
  useThemeProfileSync();
  useLanguageProfileSync();
  const { t } = useTranslation();

  const handleSignOut = () => {
    signOut().catch((error) => log.e('[AppLayout] signOut failed', error));
  };

  return (
    <div className="flex min-h-full">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 p-3 transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="glass flex h-full flex-col rounded-[28px] p-4 ring-1 ring-white/[0.05]">
          <div className="mb-8 flex items-center gap-3 px-2 pt-1">
            <AppLogo size={36} />
            <div>
              <p className="text-sm font-semibold leading-tight">Trading Journal</p>
              <p className="text-xs text-muted">{t('appName')}</p>
            </div>
          </div>
          <Sidebar onNavigate={() => setIsMenuOpen(false)} isAdmin={Boolean(access?.is_admin)} />
          <div className="mt-auto mb-3 px-2 text-[11px] leading-5 text-muted">
            <p><kbd className="rounded bg-surface-3 px-1">N</kbd> {t('shell.shortcutsNew')} · <kbd className="rounded bg-surface-3 px-1">/</kbd> {t('shell.shortcutsSearch')}</p>
            <p><kbd className="rounded bg-surface-3 px-1">1</kbd>–<kbd className="rounded bg-surface-3 px-1">9</kbd> {t('shell.shortcutsPages')}</p>
          </div>
          <Link to="/guide#disclaimer" className="mb-3 block px-2 text-[10px] leading-4 text-muted hover:text-text">
            {t('shell.disclaimer')}
          </Link>
          <div className="rounded-2xl bg-surface-2/70 p-3">
            <p className="truncate text-xs text-muted">{user.email}</p>
            <button className="mt-2 text-xs font-medium text-tertiary hover:underline" onClick={handleSignOut}>
              {t('shell.signOut')}
            </button>
          </div>
        </div>
      </aside>
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-col gap-2 px-3 pt-3 sm:px-4 lg:px-6">
          <div className="glass flex w-full min-w-0 items-center gap-2 rounded-full px-2 py-2 ring-1 ring-white/[0.05] sm:gap-3 sm:px-3">
            <button className="btn-ghost h-9 w-9 shrink-0 p-0 lg:hidden" onClick={() => setIsMenuOpen(true)} aria-label={t('shell.openMenu')}>
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0 flex-1 sm:w-56 sm:flex-none">
              <AccountSelect />
            </div>
            <HeaderNewsTicker className="hidden lg:flex" />
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <LanguageSwitcher />
              <ThemeSwitcher />
            </div>
          </div>
          <HeaderNewsTicker className="glass flex lg:hidden" />
        </header>
        {isBanned && (
          <button
            type="button"
            onClick={() => setIsBanNoticeDismissed(false)}
            className="mx-4 mt-3 flex items-center gap-2 rounded-2xl bg-loss/15 px-4 py-2 text-left text-sm text-loss lg:mx-6"
          >
            <ShieldBan className="h-4 w-4 shrink-0" /> {t('shell.bannedBanner')}
          </button>
        )}
        <main className="mx-auto w-full min-w-0 max-w-[1400px] flex-1 px-3 py-4 sm:p-4 lg:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
              transition={PAGE_TRANSITION}
            >
              <Suspense fallback={<LoadingState />}>
                <FrozenOutlet />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <AnimatePresence>
        {isBanned && access && !isBanNoticeDismissed && <BanNoticeModal status={access} onClose={() => setIsBanNoticeDismissed(true)} />}
      </AnimatePresence>
    </div>
  );
}
