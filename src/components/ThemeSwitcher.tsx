import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown, Leaf, Moon, MoonStar, Sun, type LucideIcon } from 'lucide-react';
import { useTheme, type ThemeName } from '../hooks/theme';
import { blurActiveElement, useOutsideClick } from '../hooks/useOutsideClick';
import { ThemeSwatch } from './ThemeSwatch';

const THEME_OPTIONS: { value: ThemeName; label: string; Icon: LucideIcon }[] = [
  { value: 'light', label: 'Sáng', Icon: Sun },
  { value: 'dark', label: 'Tối', Icon: Moon },
  { value: 'green', label: 'Xanh tối', Icon: Leaf },
  { value: 'black', label: 'Đen', Icon: MoonStar },
];

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const current = THEME_OPTIONS.find((option) => option.value === theme) ?? THEME_OPTIONS[0];
  const dismiss = useCallback(() => {
    setIsOpen(false);
    blurActiveElement();
  }, []);
  const outsideRefs = useMemo(() => [containerRef] as RefObject<HTMLElement>[], []);
  useOutsideClick(outsideRefs, dismiss, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => event.key === 'Escape' && dismiss();
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, dismiss]);

  const choose = (value: ThemeName) => {
    setTheme(value);
    dismiss();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Giao diện: ${current.label}`}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface-2 px-2.5 text-sm text-text transition-colors hover:bg-surface-3 sm:h-9 sm:px-3"
      >
        <current.Icon className="h-4 w-4 text-accent" />
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.ul
            role="listbox"
            aria-label="Chọn giao diện"
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
            style={{ transformOrigin: 'top right' }}
            className="glass absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-border p-1.5 shadow-2xl"
          >
            {THEME_OPTIONS.map(({ value, label, Icon }) => (
              <li key={value} role="option" aria-selected={value === theme}>
                <button
                  type="button"
                  onClick={() => choose(value)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors ${value === theme ? 'bg-accent/15 text-accent' : 'text-text hover:bg-surface-3'}`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1">{label}</span>
                  <ThemeSwatch theme={value} />
                  <Check className={`h-4 w-4 shrink-0 ${value === theme ? 'opacity-100' : 'opacity-0'}`} />
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
