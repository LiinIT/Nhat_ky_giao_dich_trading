import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router-dom';
import { BookOpen, Dices, LayoutDashboard, Newspaper, NotebookPen, PieChart, ShieldCheck, Sparkles, Users, Wallet, GraduationCap, HeartHandshake } from 'lucide-react';
import { motion } from 'framer-motion';

export const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.overview', Icon: LayoutDashboard },
  { to: '/news', labelKey: 'nav.news', Icon: Newspaper },
  { to: '/journal', labelKey: 'nav.journal', Icon: NotebookPen },
  { to: '/analysis', labelKey: 'nav.analysis', Icon: PieChart },
  { to: '/bets', labelKey: 'nav.bets', Icon: Dices },
  { to: '/market', labelKey: 'nav.market', Icon: Sparkles },
  { to: '/friends', labelKey: 'nav.friends', Icon: Users },
  { to: '/accounts', labelKey: 'nav.accounts', Icon: Wallet },
  { to: '/course', labelKey: 'nav.course', Icon: GraduationCap },
  { to: '/vent', labelKey: 'nav.vent', Icon: HeartHandshake },
  { to: '/guide', labelKey: 'nav.guide', Icon: BookOpen },
] as const;

const ADMIN_ITEM = { to: '/admin', labelKey: 'nav.admin', Icon: ShieldCheck } as const;

export function Sidebar({ onNavigate, isAdmin = false }: { onNavigate?: () => void; isAdmin?: boolean }) {
  const items = isAdmin ? [...NAV_ITEMS, ADMIN_ITEM] : NAV_ITEMS;
  const { t } = useTranslation();
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `relative flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors ${
              isActive ? 'text-on-accent' : 'text-muted hover:bg-surface-2 hover:text-text'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 480, damping: 36 }}
                />
              )}
              <item.Icon className="relative h-4 w-4" />
              <span className="relative font-medium">{t(item.labelKey)}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
