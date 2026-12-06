import { NavLink } from 'react-router-dom';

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
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${
              isActive ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-surface-2 hover:text-text'
            }`
          }
        >
          <span className="w-4 text-center">{item.icon}</span>
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
