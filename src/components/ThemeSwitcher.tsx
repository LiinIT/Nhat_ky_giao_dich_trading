import { motion } from 'framer-motion';
import { Leaf, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useTheme, type ThemeName } from '../hooks/theme';

const THEME_OPTIONS: { value: ThemeName; label: string; Icon: LucideIcon }[] = [
  { value: 'light', label: 'Sáng', Icon: Sun },
  { value: 'dark', label: 'Tối', Icon: Moon },
  { value: 'green', label: 'Xanh tối', Icon: Leaf },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="inline-flex rounded-full bg-surface-2 p-1" role="radiogroup" aria-label="Giao diện">
      {THEME_OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          role="radio"
          aria-checked={theme === value}
          title={label}
          onClick={() => setTheme(value)}
          className={`relative flex h-7 w-7 items-center justify-center rounded-full transition-colors sm:h-8 sm:w-8 ${
            theme === value ? 'text-on-accent' : 'text-muted hover:text-text'
          }`}
        >
          {theme === value && (
            <motion.span layoutId="theme-active" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />
          )}
          <Icon className="relative h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
