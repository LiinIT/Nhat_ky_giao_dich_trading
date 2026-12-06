import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronDown, Circle } from 'lucide-react';
import type { Concept } from '../../../types/course';
import { ConceptBody } from './ConceptBody';
import { i18n } from '../../../i18n';

interface ConceptCardProps {
  concept: Concept;
  isOpen: boolean;
  isLearned: boolean;
  moduleLabel?: string;
  onToggle: () => void;
  onToggleLearned: () => void;
}

const SCROLL_DELAY_MS = 250;

export function ConceptCard({ concept, isOpen, isLearned, moduleLabel, onToggle, onToggleLearned }: ConceptCardProps) {
  const cardRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), SCROLL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const LearnedIcon = isLearned ? CheckCircle2 : Circle;

  return (
    <article ref={cardRef} id={`concept-${concept.id}`} className={`rounded-2xl bg-surface/80 ring-1 transition-colors ${isOpen ? 'ring-accent/50' : 'ring-border/50'}`}>
      <div className="flex items-start gap-2 p-3 sm:p-4">
        <button type="button" onClick={onToggle} className="flex min-w-0 flex-1 items-start gap-3 text-left" aria-expanded={isOpen}>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="font-semibold">{concept.name}</h3>
              {concept.short && <span className="text-xs text-muted">{concept.short}</span>}
              {moduleLabel && <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] text-muted">{moduleLabel}</span>}
            </div>
            <p className="mt-0.5 text-sm text-muted">{concept.summary}</p>
          </div>
          <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="mt-1 shrink-0 text-muted">
            <ChevronDown className="h-4 w-4" />
          </motion.span>
        </button>
        <button
          type="button"
          onClick={onToggleLearned}
          className={`shrink-0 rounded-full p-1 transition-colors ${isLearned ? 'text-profit' : 'text-muted hover:text-text'}`}
          title={isLearned ? i18n.t('guide.understoodClickUnmark') : i18n.t('guide.markAsUnderstood')}
          aria-label={i18n.t('guide.markAsUnderstood')}
          aria-pressed={isLearned}
        >
          <LearnedIcon className="h-5 w-5" />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="border-t border-border/50 p-3 sm:p-4">
              <ConceptBody concept={concept} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
