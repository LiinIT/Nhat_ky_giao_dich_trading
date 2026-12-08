import { Lock } from 'lucide-react';
import type { CourseModule } from '../../../types/course';
import { i18n } from '../../../i18n';

interface CoursePart {
  index: number;
  moduleIds: string[];
}

interface ModulePickerProps {
  modules: CourseModule[];
  parts: CoursePart[];
  activeId: string;
  completedIds: ReadonlySet<string>;
  isModuleLocked: (module: CourseModule) => boolean;
  onSelect: (moduleId: string) => void;
}

export function ModulePicker({ modules, parts, activeId, completedIds, isModuleLocked, onSelect }: ModulePickerProps) {
  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {parts.map((part) => (
        <section key={part.index} className="shrink-0">
          <p className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-wide text-muted">{i18n.t('guide.part', { index: part.index })}</p>
          <div className="flex gap-2">
            {modules
              .filter((module) => part.moduleIds.includes(module.id))
              .map((module) => {
                const completed = module.concepts.filter((concept) => completedIds.has(concept.id)).length;
                const isActive = module.id === activeId;
                const isLocked = isModuleLocked(module);
                return (
                  <button
                    key={module.id}
                    type="button"
                    onClick={() => onSelect(module.id)}
                    className={`shrink-0 rounded-2xl px-3 py-2 text-left ring-1 transition-colors ${isActive ? 'bg-accent/15 ring-accent' : 'bg-surface/80 ring-border/50 hover:ring-accent/40'}`}
                  >
                    <span className={`flex items-center gap-1 text-sm font-semibold ${isActive ? 'text-accent' : ''} ${isLocked ? 'text-muted' : ''}`}>
                      {isLocked && <Lock className="h-3 w-3" />}
                      {module.title}
                    </span>
                    <span className="block text-[10px] text-muted">
                      {isLocked ? i18n.t('guide.moduleLocked') : i18n.t('guide.understood', { learned: completed, count: module.concepts.length })}
                    </span>
                  </button>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
