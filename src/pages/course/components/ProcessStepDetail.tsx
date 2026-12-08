import { ChevronLeft, ChevronRight, HelpCircle, Lightbulb } from 'lucide-react';
import type { ProcessStep } from '../../../types/course';
import { i18n } from '../../../i18n';

interface ProcessStepDetailProps {
  step: ProcessStep;
  index: number;
  count: number;
  onSelect: (index: number) => void;
}

const NAV_BUTTON = 'flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted transition hover:bg-surface-2 hover:text-text disabled:pointer-events-none disabled:opacity-40';

export function ProcessStepDetail({ step, index, count, onSelect }: ProcessStepDetailProps) {
  return (
    <article className="space-y-3 text-sm">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">{i18n.t('guide.processStepOf', { index: index + 1, count })}</p>
        <h3 className="text-base font-semibold">{step.title}</h3>
      </div>
      <p className="leading-relaxed text-text/90">{step.detail}</p>
      <p className="flex items-start gap-1.5 text-warn">
        <HelpCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <span className="font-semibold">{i18n.t('guide.processCheck')}:</span> {step.check}
        </span>
      </p>
      <div className="flex items-start gap-2 rounded-xl bg-accent/10 px-3 py-2.5 leading-relaxed ring-1 ring-accent/20">
        <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <span>
          <span className="font-semibold text-accent">{i18n.t('guide.processExample')}:</span> {step.example}
        </span>
      </div>
      <div className="flex justify-between">
        <button type="button" className={NAV_BUTTON} disabled={index === 0} onClick={() => onSelect(index - 1)}>
          <ChevronLeft className="h-4 w-4" /> {i18n.t('guide.processPrev')}
        </button>
        <button type="button" className={NAV_BUTTON} disabled={index === count - 1} onClick={() => onSelect(index + 1)}>
          {i18n.t('guide.processNext')} <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
