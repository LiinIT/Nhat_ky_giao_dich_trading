import type { CourseModule } from '../../../types/course';
import { i18n } from '../../../i18n';

interface ModulePickerProps {
  modules: CourseModule[];
  activeId: string;
  learnedIds: string[];
  onSelect: (moduleId: string) => void;
}

export function ModulePicker({ modules, activeId, learnedIds, onSelect }: ModulePickerProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {modules.map((module, index) => {
        const learned = module.concepts.filter((concept) => learnedIds.includes(concept.id)).length;
        const isActive = module.id === activeId;
        return (
          <button
            key={module.id}
            type="button"
            onClick={() => onSelect(module.id)}
            className={`shrink-0 rounded-2xl px-3 py-2 text-left ring-1 transition-colors ${isActive ? 'bg-accent/15 ring-accent' : 'bg-surface/80 ring-border/50 hover:ring-accent/40'}`}
          >
            <span className="block text-[10px] text-muted">{i18n.t('guide.part', { index: index + 1 })}</span>
            <span className={`block text-sm font-semibold ${isActive ? 'text-accent' : ''}`}>{module.title}</span>
            <span className="block text-[10px] text-muted">
              {i18n.t('guide.understood', { learned, count: module.concepts.length })}
            </span>
          </button>
        );
      })}
    </div>
  );
}
