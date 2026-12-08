import { AlertTriangle, BookOpenCheck, Eye, Lightbulb, NotebookPen, Puzzle, Sprout, Target } from 'lucide-react';
import type { Concept } from '../../../types/course';
import { CandleDiagram } from './CandleDiagram';
import { ChartSlides } from './ChartSlides';
import { ConceptSection } from './ConceptSection';
import { TimeWindowTable } from './TimeWindowTable';
import { NewsScenarioTable } from './NewsScenarioTable';
import { i18n } from '../../../i18n';
import { displayValue } from '../../../i18n/valueLabels';

export function ConceptBody({ concept }: { concept: Concept }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="space-y-3">
        {concept.slides ? <ChartSlides slides={concept.slides} wide={false} /> : concept.diagram && <CandleDiagram diagram={concept.diagram} />}
        <div className="rounded-2xl bg-accent/10 p-3 ring-1 ring-accent/25">
          <ConceptSection title={i18n.t('guide.example')} Icon={BookOpenCheck} text={concept.example} />
        </div>
        {concept.timeWindows && <TimeWindowTable windows={concept.timeWindows} />}
        {concept.journalFactor && (
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <NotebookPen className="h-3.5 w-3.5" />
            {i18n.t('guide.journalChooseFactor')} <span className="rounded-md bg-surface-3 px-1.5 py-0.5 font-medium text-text">{displayValue(concept.journalFactor)}</span>
          </p>
        )}
      </div>
      <div className="space-y-3">
        <ConceptSection title={i18n.t('guide.howSpot')} Icon={Eye} items={concept.identify} />
        <ConceptSection title={i18n.t('guide.components')} Icon={Puzzle} items={concept.parts} />
        <ConceptSection title={i18n.t('guide.howUse')} Icon={Target} items={concept.use} tone="text-profit" />
        <ConceptSection title={i18n.t('guide.whyWorks')} Icon={Lightbulb} text={concept.why} tone="text-warn" />
        <ConceptSection title={i18n.t('guide.whyForms')} Icon={Sprout} text={concept.origin} tone="text-tertiary" />
        <ConceptSection title={i18n.t('guide.commonMistakes')} Icon={AlertTriangle} items={concept.mistakes} tone="text-loss" />
      </div>
      {concept.scenarios && (
        <div className="md:col-span-2">
          <NewsScenarioTable scenarios={concept.scenarios} />
        </div>
      )}
    </div>
  );
}
