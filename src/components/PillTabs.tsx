import { motion } from 'framer-motion';

export interface PillTab<T extends string> {
  value: T;
  label: string;
  badge?: number;
}

interface PillTabsProps<T extends string> {
  tabs: PillTab<T>[];
  value: T;
  onChange: (value: T) => void;
  layoutId: string;
}

export function PillTabs<T extends string>({ tabs, value, onChange, layoutId }: PillTabsProps<T>) {
  return (
    <div className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-surface-2 p-1">
      {tabs.map((item) => (
        <button
          key={item.value}
          type="button"
          onClick={() => onChange(item.value)}
          className={`relative rounded-full px-4 py-1.5 text-sm transition-colors ${value === item.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
        >
          {value === item.value && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          <span className="relative">
            {item.label}
            {item.badge ? <span className="ml-1.5 rounded-full bg-tertiary/25 px-1.5 text-[10px] font-bold">{item.badge}</span> : null}
          </span>
        </button>
      ))}
    </div>
  );
}
