import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Concept, CourseModule } from '../../../types/course';
import type { LessonStatus } from '../../../utils/courseLock';
import type { ConceptMatch } from '../../../utils/courseSearch';
import { ConceptCard } from './ConceptCard';
import { ModulePicker } from './ModulePicker';
import { i18n } from '../../../i18n';

interface CoursePart {
  index: number;
  moduleIds: string[];
}

interface TheoryViewProps {
  modules: CourseModule[];
  parts: CoursePart[];
  activeModuleId: string;
  searchMatches: ConceptMatch[] | null;
  openConceptId: string | null;
  completedIds: ReadonlySet<string>;
  statusOf: (conceptId: string) => LessonStatus;
  previousOf: (conceptId: string) => Concept | null;
  hasNext: (conceptId: string) => boolean;
  onSelectModule: (moduleId: string) => void;
  onToggleConcept: (conceptId: string) => void;
  onComplete: (conceptId: string) => void;
  onNext: (conceptId: string) => void;
}

export function TheoryView(props: TheoryViewProps) {
  const { modules, parts, activeModuleId, searchMatches, openConceptId, completedIds, statusOf, previousOf, hasNext, onSelectModule, onToggleConcept, onComplete, onNext } = props;
  const activeModule = modules.find((module) => module.id === activeModuleId) ?? modules[0];
  const items: ConceptMatch[] =
    searchMatches ?? activeModule.concepts.map((concept) => ({ moduleId: activeModule.id, moduleTitle: activeModule.title, concept }));

  return (
    <div className="space-y-3">
      {!searchMatches && (
        <>
          <ModulePicker
            modules={modules}
            parts={parts}
            activeId={activeModule.id}
            completedIds={completedIds}
            isModuleLocked={(module) => statusOf(module.concepts[0]?.id ?? '') === 'locked'}
            onSelect={onSelectModule}
          />
          <p className="text-sm text-muted">
            {activeModule.description}
            {activeModule.appLink && (
              <Link to={activeModule.appLink.path} className="ml-2 inline-flex items-center gap-0.5 font-medium text-accent hover:underline">
                {activeModule.appLink.label} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </p>
        </>
      )}
      {searchMatches && searchMatches.length > 0 && <p className="text-sm text-muted">{i18n.t('guide.matchingLessons', { count: searchMatches.length })}</p>}
      {searchMatches?.length === 0 && (
        <p className="rounded-2xl bg-surface-2/50 p-6 text-center text-sm text-muted">{i18n.t('guide.noLessonsFoundTry')}</p>
      )}
      {items.map(({ concept, moduleTitle }) => (
        <ConceptCard
          key={concept.id}
          concept={concept}
          moduleLabel={searchMatches ? moduleTitle : undefined}
          status={statusOf(concept.id)}
          previousName={previousOf(concept.id)?.name ?? null}
          isOpen={openConceptId === concept.id}
          hasNext={hasNext(concept.id)}
          onToggle={() => onToggleConcept(concept.id)}
          onComplete={() => onComplete(concept.id)}
          onNext={() => onNext(concept.id)}
        />
      ))}
    </div>
  );
}
