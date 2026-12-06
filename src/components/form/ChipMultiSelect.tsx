import { displayValue } from '../../i18n/valueLabels';
import { useTranslation } from 'react-i18next';
import { useState, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

interface ChipMultiSelectProps {
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
  onCreate?: (value: string) => void;
}

export function ChipMultiSelect({ options, value, onChange, onCreate }: ChipMultiSelectProps) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  const allOptions = [...new Set([...options, ...value])];

  const toggle = (option: string) => {
    onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option]);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const option = draft.trim();
    if (!option) return;
    if (!allOptions.includes(option)) onCreate?.(option);
    if (!value.includes(option)) onChange([...value, option]);
    setDraft('');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <AnimatePresence initial={false}>
        {allOptions.map((option) => {
          const isSelected = value.includes(option);
          return (
            <motion.button
              key={option}
              layout
              type="button"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => toggle(option)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                isSelected ? 'border-accent/60 bg-accent/20 text-accent' : 'border-border text-muted hover:text-text'
              }`}
            >
              <span className="flex items-center gap-1">
                {isSelected && <Check className="h-3 w-3" />}
                {displayValue(option)}
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
      {onCreate && (
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t('combobox.addChip')}
          className="w-32 rounded-full border border-dashed border-border bg-transparent px-3 py-1 text-xs outline-none placeholder:text-muted focus:border-accent"
        />
      )}
    </div>
  );
}
