import { NavLink } from 'react-router-dom';
import { BookOpen, Dices, LayoutDashboard, Newspaper, NotebookPen, PieChart, Sparkles, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';

export const NAV_ITEMS = [
  { to: '/', label: 'Tổng quan', Icon: LayoutDashboard },
  { to: '/news', label: 'Tin tức', Icon: Newspaper },
  { to: '/journal', label: 'Nhật ký lệnh', Icon: NotebookPen },
  { to: '/analysis', label: 'Phân tích & Kiểm kê', Icon: PieChart },
  { to: '/bets', label: 'Cá cược theo tin', Icon: Dices },
  { to: '/market', label: 'Phân tích thị trường', Icon: Sparkles },
  { to: '/accounts', label: 'Tài khoản', Icon: Wallet },
  { to: '/guide', label: 'Hướng dẫn & Miễn trừ', Icon: BookOpen },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => (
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
              <span className="relative font-medium">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
