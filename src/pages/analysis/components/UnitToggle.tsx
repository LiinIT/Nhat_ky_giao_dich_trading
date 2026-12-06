import { motion } from 'framer-motion';
import type { DisplayUnit } from '../../../utils/displayUnit';
import { i18n } from '../../../i18n';

interface UnitToggleProps {
  unit: DisplayUnit;
  currency: string;
  isPercentAvailable: boolean;
  onChange: (unit: DisplayUnit) => void;
}

export function UnitToggle({ unit, currency, isPercentAvailable, onChange }: UnitToggleProps) {
  const options: { value: DisplayUnit; label: string; disabled?: boolean; title?: string }[] = [
    { value: 'R', label: 'R' },
    { value: 'money', label: currency === 'USD' ? '$' : currency },
    { value: 'percent', label: '%', disabled: !isPercentAvailable, title: isPercentAvailable ? i18n.t('analysis.ownedCapital') : i18n.t('analysis.enterInitialCapitalAccounts') },
  ];
  return (
    <div className="inline-flex rounded-full bg-surface-2 p-1" role="radiogroup" aria-label={i18n.t('analysis.displayUnit')}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={unit === option.value}
          disabled={option.disabled}
          title={option.title}
          onClick={() => onChange(option.value)}
          className={`relative min-w-12 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
            unit === option.value ? 'text-on-accent' : 'text-muted hover:text-text'
          }`}
        >
          {unit === option.value && (
            <motion.span layoutId="analysis-unit" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
          )}
          <span className="relative">{option.label}</span>
        </button>
      ))}
    </div>
  );
}
