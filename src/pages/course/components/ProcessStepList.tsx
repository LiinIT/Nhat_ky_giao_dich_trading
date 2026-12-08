import type { ProcessStep } from '../../../types/course';

interface ProcessStepListProps {
  steps: ProcessStep[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export function ProcessStepList({ steps, selectedIndex, onSelect }: ProcessStepListProps) {
  return (
    <ol className="space-y-1.5">
      {steps.map((step, index) => {
        const isSelected = index === selectedIndex;
        return (
          <li key={step.title}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-current={isSelected ? 'step' : undefined}
              className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition ${
                isSelected ? 'bg-accent/15 font-semibold text-text ring-1 ring-accent/40' : 'text-muted hover:bg-surface-2 hover:text-text'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isSelected ? 'bg-accent text-on-accent' : 'bg-surface-2 text-muted ring-1 ring-border/60'
                }`}
              >
                {index + 1}
              </span>
              <span className="min-w-0">{step.title}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
