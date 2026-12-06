import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { AccountSelect } from './AccountSelect';
import { signOut } from '../services/authService';
import { useCurrentUser } from '../hooks/authContext';
import { log } from '../lib/logger';

export function AppLayout() {
  const user = useCurrentUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignOut = () => {
    signOut().catch((error) => log.e('[AppLayout] signOut failed', error));
  };

  return (
    <div className="flex min-h-full">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 border-r border-border bg-surface p-4 transition-transform lg:static lg:translate-x-0 ${
          isMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <p className="mb-6 px-3 text-lg font-bold">📈 Trading Journal</p>
        <Sidebar onNavigate={() => setIsMenuOpen(false)} />
      </aside>
      {isMenuOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setIsMenuOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur">
          <button className="btn-ghost lg:hidden" onClick={() => setIsMenuOpen(true)} aria-label="Mở menu">
            ☰
          </button>
          <AccountSelect />
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-muted sm:inline">{user.email}</span>
            <button className="btn-ghost" onClick={handleSignOut}>
              Đăng xuất
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
