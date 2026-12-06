import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { to: '/', label: 'Tổng quan', icon: '◧' },
  { to: '/journal', label: 'Nhật ký lệnh', icon: '☰' },
  { to: '/analysis', label: 'Phân tích & Kiểm kê', icon: '◔' },
  { to: '/news', label: 'Tin tức', icon: '◉' },
  { to: '/accounts', label: 'Tài khoản', icon: '◈' },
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
              <span className="relative w-4 text-center">{item.icon}</span>
              <span className="relative font-medium">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
