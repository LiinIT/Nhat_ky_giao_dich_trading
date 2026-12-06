import { displayValue } from '../../i18n/valueLabels';
import { useTranslation } from 'react-i18next';
import { useMemo, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crosshair, ListChecks, Plus, Search, X } from 'lucide-react';
import { CUSTOM_GROUP_ID, CUSTOM_GROUP_LABEL, ENTRY_FACTOR_GROUPS } from '../../constants/entryFactorGroups';

interface EntryFactorPickerProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  customFactors: string[];
  onCreate: (factor: string) => void;
}

export function EntryFactorPicker({ label, value, onChange, customFactors, onCreate }: EntryFactorPickerProps) {
  const { t } = useTranslation();
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [activeGroupId, setActiveGroupId] = useState(ENTRY_FACTOR_GROUPS[0].id);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState('');

  const groups = useMemo(() => {
    const builtIn = new Set(ENTRY_FACTOR_GROUPS.flatMap((group) => group.factors.map((factor) => factor.toLowerCase())));
    const custom = [...new Set([...customFactors, ...value])].filter((factor) => !builtIn.has(factor.toLowerCase()));
    return [...ENTRY_FACTOR_GROUPS, { id: CUSTOM_GROUP_ID, label: CUSTOM_GROUP_LABEL, factors: custom }];
  }, [customFactors, value]);

  const search = query.trim().toLowerCase();
  const visibleFactors = search
    ? groups.flatMap((group) => group.factors.filter((factor) => `${factor} ${displayValue(factor)}`.toLowerCase().includes(search)))
    : groups.find((group) => group.id === activeGroupId)?.factors ?? [];

  const toggle = (factor: string) => onChange(value.includes(factor) ? value.filter((item) => item !== factor) : [...value, factor]);

  const handleDraftKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const factor = draft.trim();
    if (!factor) return;
    const isKnown = groups.some((group) => group.factors.some((item) => item.toLowerCase() === factor.toLowerCase()));
    if (!isKnown) onCreate(factor);
    if (!value.includes(factor)) onChange([...value, factor]);
    setDraft('');
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-tertiary">
          <Crosshair className="h-4 w-4" />
          {label}
          {value.length > 0 && (
            <span className="rounded-full bg-tertiary/20 px-1.5 py-0.5 text-[10px] font-bold leading-none">{value.length}</span>
          )}
        </span>
        <button
          type="button"
          onClick={() => setIsPanelOpen(!isPanelOpen)}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            isPanelOpen ? 'bg-accent text-on-accent' : 'bg-accent/15 text-accent hover:bg-accent/25'
          }`}
        >
          <ListChecks className="h-3.5 w-3.5" /> {isPanelOpen ? t('factorPicker.close') : t('factorPicker.open')}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-tertiary/5 p-2 ring-1 ring-tertiary/40 transition-shadow focus-within:ring-2 focus-within:ring-tertiary/60">
        <AnimatePresence initial={false}>
          {value.map((factor) => (
            <motion.span
              key={factor}
              layout
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              className="inline-flex items-center gap-1 rounded-full bg-accent/20 py-0.5 pl-2.5 pr-1 text-xs text-accent"
            >
              {displayValue(factor)}
              <button type="button" onClick={() => toggle(factor)} className="rounded-full p-0.5 hover:bg-accent/20" aria-label={t('factorPicker.remove', { factor: displayValue(factor) })}>
                <X className="h-3 w-3" />
              </button>
            </motion.span>
          ))}
        </AnimatePresence>
        <span className="inline-flex flex-1 items-center gap-1 text-xs text-muted">
          <Plus className="h-3.5 w-3.5 shrink-0" />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleDraftKeyDown}
            placeholder={value.length ? t('factorPicker.addMore') : t('factorPicker.emptyHint')}
            className="min-w-[140px] flex-1 bg-transparent py-0.5 outline-none placeholder:text-muted"
          />
        </span>
      </div>

      <AnimatePresence initial={false}>
        {isPanelOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="mt-2 rounded-2xl border border-border/70 p-3">
              <div className="mb-2 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-1.5">
                <Search className="h-3.5 w-3.5 text-muted" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('factorPicker.searchPlaceholder')}
                  className="w-full bg-transparent text-xs outline-none placeholder:text-muted"
                />
              </div>
              {!search && (
                <div className="mb-3 flex flex-wrap gap-1">
                  {groups.map((group) => {
                    const selectedCount = group.factors.filter((factor) => value.includes(factor)).length;
                    const isActive = group.id === activeGroupId;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setActiveGroupId(group.id)}
                        className={`relative rounded-full px-3 py-1 text-xs transition-colors ${isActive ? 'text-on-accent' : 'text-muted hover:text-text'}`}
                      >
                        {isActive && (
                          <motion.span layoutId="factor-group" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
                        )}
                        <span className="relative">
                          {displayValue(group.label)}
                          {selectedCount > 0 && <span className={isActive ? '' : 'text-accent'}> · {selectedCount}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <div className="flex max-h-64 flex-wrap gap-1.5 overflow-y-auto">
                {visibleFactors.length === 0 && (
                  <p className="text-xs text-muted">{search ? t('factorPicker.notFound') : t('factorPicker.noCustom')}</p>
                )}
                {visibleFactors.map((factor) => {
                  const isSelected = value.includes(factor);
                  return (
                    <motion.button
                      key={factor}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => toggle(factor)}
                      className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                        isSelected ? 'border-accent/60 bg-accent/20 text-accent' : 'border-border text-muted hover:border-accent/40 hover:text-text'
                      }`}
                    >
                      {displayValue(factor)}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
