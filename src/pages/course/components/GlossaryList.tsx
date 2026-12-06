import { ArrowRight } from 'lucide-react';
import type { GlossaryTerm } from '../../../types/course';
import { i18n } from '../../../i18n';

interface GlossaryListProps {
  terms: GlossaryTerm[];
  onOpenConcept: (conceptId: string) => void;
}

export function GlossaryList({ terms, onOpenConcept }: GlossaryListProps) {
  if (!terms.length) return <p className="rounded-2xl bg-surface-2/50 p-6 text-center text-sm text-muted">{i18n.t('guide.noTermsFound')}</p>;
  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {terms.map((term) => (
        <div key={term.term} className="flex flex-col rounded-2xl bg-surface/80 p-3 ring-1 ring-border/50">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="rounded-md bg-accent px-2 py-0.5 text-xs font-bold text-on-accent">{term.term}</span>
            <span className="text-xs text-muted">{term.full}</span>
          </div>
          <p className="mt-1.5 flex-1 text-sm">{term.meaning}</p>
          {term.conceptId && (
            <button type="button" onClick={() => onOpenConcept(term.conceptId ?? '')} className="mt-2 inline-flex items-center gap-1 self-start text-xs font-medium text-accent hover:underline">
              {i18n.t('guide.viewLesson')} <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
