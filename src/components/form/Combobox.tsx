import { displayValue } from '../../i18n/valueLabels';
import { useTranslation } from 'react-i18next';
import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { blurActiveElement, useOutsideClick } from '../../hooks/useOutsideClick';
import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';

export interface ComboOption {
  value: string;
  label: string;
  group?: string;
}

interface ComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: (string | ComboOption)[];
  placeholder?: string;
  allowCreate?: boolean;
  allowClear?: boolean;
  onCreate?: (value: string) => void;
  transform?: (value: string) => string;
}

const DROPDOWN_MAX_HEIGHT = 260;
const DROPDOWN_GAP = 6;
const MIN_DROPDOWN_WIDTH = 180;
const VIEWPORT_MARGIN = 8;

const normalize = (option: string | ComboOption): ComboOption =>
  typeof option === 'string' ? { value: option, label: displayValue(option) } : option;

interface Position {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  placeAbove: boolean;
}

export function Combobox({
  id,
  value,
  onChange,
  options,
  placeholder,
  allowCreate = false,
  allowClear = true,
  onCreate,
  transform = (text) => text,
}: ComboboxProps) {
  const { t } = useTranslation();
  const listId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [position, setPosition] = useState<Position | null>(null);

  const normalized = useMemo(() => options.map(normalize), [options]);
  const selectedLabel = normalized.find((option) => option.value === value)?.label ?? value;
  const trimmedQuery = transform(query.trim());
  const filtered = normalized.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()));
  const canCreate =
    allowCreate && trimmedQuery !== '' && !normalized.some((option) => option.value.toLowerCase() === trimmedQuery.toLowerCase());
  const itemCount = filtered.length + (canCreate ? 1 : 0);

  const updatePosition = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < DROPDOWN_MAX_HEIGHT && rect.top > spaceBelow;
    const width = Math.min(Math.max(rect.width, MIN_DROPDOWN_WIDTH), window.innerWidth - VIEWPORT_MARGIN * 2);
    const left = Math.min(Math.max(rect.left, VIEWPORT_MARGIN), window.innerWidth - width - VIEWPORT_MARGIN);
    setPosition({
      top: placeAbove ? undefined : rect.bottom + DROPDOWN_GAP,
      bottom: placeAbove ? window.innerHeight - rect.top + DROPDOWN_GAP : undefined,
      left,
      width,
      placeAbove,
    });
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) searchRef.current?.focus();
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    setQuery('');
    triggerRef.current?.focus();
  };

  const dismiss = useCallback(() => {
    setIsOpen(false);
    setQuery('');
    blurActiveElement();
  }, []);
  const outsideRefs = useMemo(() => [triggerRef, listRef] as RefObject<HTMLElement>[], []);
  useOutsideClick(outsideRefs, dismiss, isOpen);

  const commit = (index: number) => {
    if (index < filtered.length) {
      onChange(filtered[index].value);
    } else if (canCreate) {
      onChange(trimmedQuery);
      onCreate?.(trimmedQuery);
    }
    close();
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, itemCount - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (itemCount) commit(activeIndex);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        className="input flex items-center justify-between gap-2 text-left"
      >
        <span className={`truncate ${value ? '' : 'text-muted'}`}>{value ? selectedLabel : placeholder ?? t('combobox.placeholder')}</span>
        <span className="flex items-center gap-1 text-muted">
          {allowClear && value && (
            <span
              role="button"
              tabIndex={-1}
              aria-label={t('combobox.clear')}
              className="rounded-full px-1 hover:text-text"
              onClick={(event) => {
                event.stopPropagation();
                onChange('');
              }}
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex">
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </span>
      </button>

      {createPortal(
        <AnimatePresence>
          {isOpen && position && (
            <>
              <motion.div
                ref={listRef}
                id={listId}
                role="listbox"
                initial={{ opacity: 0, scale: 0.96, y: position.placeAbove ? 6 : -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
                transition={{ type: 'spring', stiffness: 520, damping: 34 }}
                style={{
                  top: position.top,
                  bottom: position.bottom,
                  left: position.left,
                  width: position.width,
                  transformOrigin: position.placeAbove ? 'bottom' : 'top',
                }}
                className="glass fixed z-[61] overflow-hidden rounded-2xl border border-border shadow-2xl"
              >
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={allowCreate ? t('combobox.searchOrCreate') : t('combobox.search')}
                  className="w-full border-b border-border bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted"
                />
                <ul className="overflow-y-auto p-1" style={{ maxHeight: DROPDOWN_MAX_HEIGHT - 44 }}>
                  {filtered.map((option, index) => (
                    <Fragment key={option.value}>
                    {option.group && option.group !== filtered[index - 1]?.group && (
                      <li role="presentation" className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wide text-muted">
                        {displayValue(option.group)}
                      </li>
                    )}
                    <li
                      role="option"
                      aria-selected={option.value === value}
                      onMouseEnter={() => setActiveIndex(index)}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => commit(index)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                        index === activeIndex ? 'bg-accent/15 text-accent' : ''
                      }`}
                    >
                      {option.label}
                      {option.value === value && <Check className="h-3.5 w-3.5" />}
                    </li>
                    </Fragment>
                  ))}
                  {canCreate && (
                    <li
                      role="option"
                      aria-selected={false}
                      onMouseEnter={() => setActiveIndex(filtered.length)}
                      onClick={() => commit(filtered.length)}
                      className={`cursor-pointer rounded-xl px-3 py-2 text-sm transition-colors ${
                        activeIndex === filtered.length ? 'bg-accent/15 text-accent' : 'text-accent'
                      }`}
                    >
                      <span className="flex items-center gap-1.5"><Plus className="h-3.5 w-3.5" /> {t('combobox.create', { value: trimmedQuery })}</span>
                    </li>
                  )}
                  {!itemCount && <li className="px-3 py-2 text-sm text-muted">{t('combobox.noResults')}</li>}
                </ul>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
