import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { blurActiveElement, useOutsideClick } from '../hooks/useOutsideClick';

export interface HeaderSelectOption<Value extends string> {
  value: Value;
  label: string;
  icon: ReactNode;
  preview?: ReactNode;
}

interface HeaderSelectProps<Value extends string> {
  options: HeaderSelectOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  triggerLabel: string;
  listLabel: string;
}

export function HeaderSelect<Value extends string>({ options, value, onChange, triggerLabel, listLabel }: HeaderSelectProps<Value>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === value) ?? options[0];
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

  const choose = (next: Value) => {
    onChange(next);
    dismiss();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={triggerLabel}
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface-2 px-2.5 text-sm text-text transition-colors hover:bg-surface-3 sm:h-9 sm:px-3"
      >
        {current.icon}
        <span className="hidden sm:inline">{current.label}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.ul
            role="listbox"
            aria-label={listLabel}
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 500, damping: 34 }}
            style={{ transformOrigin: 'top right' }}
            className="glass absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-border p-1.5 shadow-2xl"
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => choose(option.value)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition-colors ${isSelected ? 'bg-accent/15 text-accent' : 'text-text hover:bg-surface-3'}`}
                  >
                    {option.icon}
                    <span className="flex-1">{option.label}</span>
                    {option.preview}
                    <Check className={`h-4 w-4 shrink-0 ${isSelected ? 'opacity-100' : 'opacity-0'}`} />
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
