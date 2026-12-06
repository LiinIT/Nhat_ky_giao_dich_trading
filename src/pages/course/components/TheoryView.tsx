import type { CourseModule } from '../../../types/course';
import type { ConceptMatch } from '../../../utils/courseSearch';
import { ConceptCard } from './ConceptCard';
import { ModulePicker } from './ModulePicker';

interface TheoryViewProps {
  modules: CourseModule[];
  activeModuleId: string;
  searchMatches: ConceptMatch[] | null;
  openConceptId: string | null;
  learnedIds: string[];
  onSelectModule: (moduleId: string) => void;
  onToggleConcept: (conceptId: string) => void;
  onToggleLearned: (conceptId: string) => void;
}

export function TheoryView({ modules, activeModuleId, searchMatches, openConceptId, learnedIds, onSelectModule, onToggleConcept, onToggleLearned }: TheoryViewProps) {
  const activeModule = modules.find((module) => module.id === activeModuleId) ?? modules[0];
  const items: ConceptMatch[] =
    searchMatches ?? activeModule.concepts.map((concept) => ({ moduleId: activeModule.id, moduleTitle: activeModule.title, concept }));

  return (
    <div className="space-y-3">
      {!searchMatches && (
        <>
          <ModulePicker modules={modules} activeId={activeModule.id} learnedIds={learnedIds} onSelect={onSelectModule} />
          <p className="text-sm text-muted">{activeModule.description}</p>
        </>
      )}
      {searchMatches && searchMatches.length > 0 && <p className="text-sm text-muted">{searchMatches.length} bài học phù hợp</p>}
      {searchMatches?.length === 0 && (
        <p className="rounded-2xl bg-surface-2/50 p-6 text-center text-sm text-muted">Không tìm thấy bài học. Thử từ khác hoặc xem tab Thuật ngữ.</p>
      )}
      {items.map(({ concept, moduleTitle }) => (
        <ConceptCard
          key={concept.id}
          concept={concept}
          moduleLabel={searchMatches ? moduleTitle : undefined}
          isOpen={openConceptId === concept.id}
          isLearned={learnedIds.includes(concept.id)}
          onToggle={() => onToggleConcept(concept.id)}
          onToggleLearned={() => onToggleLearned(concept.id)}
        />
      ))}
    </div>
  );
}
