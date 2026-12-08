import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown, Lock } from 'lucide-react';
import type { Concept } from '../../../types/course';
import type { LessonStatus } from '../../../utils/courseLock';
import { ConceptBody } from './ConceptBody';
import { LessonGate } from './LessonGate';
import { i18n } from '../../../i18n';

interface ConceptCardProps {
  concept: Concept;
  status: LessonStatus;
  previousName: string | null;
  isOpen: boolean;
  hasNext: boolean;
  moduleLabel?: string;
  onToggle: () => void;
  onComplete: () => void;
  onNext: () => void;
}

const SCROLL_DELAY_MS = 250;

export function ConceptCard({ concept, status, previousName, isOpen, hasNext, moduleLabel, onToggle, onComplete, onNext }: ConceptCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const isUnlocked = status === 'open' || status === 'done';
  const isExpanded = isOpen && isUnlocked;

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), SCROLL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  return (
    <article
      ref={cardRef}
      id={`concept-${concept.id}`}
      className={`rounded-2xl ring-1 transition-colors ${isUnlocked ? 'bg-surface/80' : 'bg-surface/40'} ${isOpen ? 'ring-accent/50' : 'ring-border/50'}`}
    >
      <button type="button" onClick={onToggle} className="flex w-full items-start gap-3 p-3 text-left sm:p-4" aria-expanded={isExpanded} aria-disabled={status === 'locked'}>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h3 className={`font-semibold ${isUnlocked ? '' : 'text-muted'}`}>{concept.name}</h3>
            {concept.short && <span className="text-xs text-muted">{concept.short}</span>}
            {moduleLabel && <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] text-muted">{moduleLabel}</span>}
          </div>
          {isUnlocked ? <p className="mt-0.5 text-sm text-muted">{concept.summary}</p> : <LessonGate status={status} previousName={previousName} />}
        </div>
        <span className="mt-1 shrink-0 text-muted">
          {status === 'done' && <CheckCircle2 className="h-5 w-5 text-profit" aria-label={i18n.t('guide.lessonCompleted')} />}
          {status === 'open' && (
            <motion.span animate={{ rotate: isExpanded ? 180 : 0 }} className="block">
              <ChevronDown className="h-4 w-4" />
            </motion.span>
          )}
          {!isUnlocked && <Lock className="h-4 w-4" />}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="border-t border-border/50 p-3 sm:p-4">
              <ConceptBody concept={concept} />
              <div className="mt-4 flex justify-end">
                {status === 'open' && (
                  <button type="button" onClick={onComplete} className="btn-primary inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> {i18n.t('guide.completeLesson')}
                  </button>
                )}
                {status === 'done' && hasNext && (
                  <button type="button" onClick={onNext} className="btn-primary inline-flex items-center gap-1.5">
                    {i18n.t('guide.nextLesson')} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
