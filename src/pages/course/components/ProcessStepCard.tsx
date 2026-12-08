import { HelpCircle, Lightbulb } from 'lucide-react';
import type { ProcessStep } from '../../../types/course';
import { i18n } from '../../../i18n';

export function ProcessStepCard({ step, index }: { step: ProcessStep; index: number }) {
  return (
    <li className="relative flex gap-3 rounded-2xl bg-surface-2/50 p-3 text-sm ring-1 ring-border/40">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-on-accent">{index + 1}</span>
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-semibold">{step.title}</h3>
        <p className="leading-relaxed text-text/90">{step.detail}</p>
        <p className="flex items-start gap-1.5 text-xs text-warn">
          <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <span className="font-semibold">{i18n.t('guide.processCheck')}:</span> {step.check}
          </span>
        </p>
        <div className="flex items-start gap-1.5 rounded-xl bg-accent/10 px-2.5 py-2 text-xs leading-relaxed ring-1 ring-accent/20">
          <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
          <span>
            <span className="font-semibold text-accent">{i18n.t('guide.processExample')}:</span> {step.example}
          </span>
        </div>
      </div>
    </li>
  );
}
