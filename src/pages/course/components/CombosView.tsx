import type { Combo } from '../../../types/course';
import { missingRequirements } from '../../../utils/courseLock';
import { ComboCard } from './ComboCard';
import { ComboTree } from './ComboTree';
import { LockedComboCard } from './LockedComboCard';
import { i18n } from '../../../i18n';

interface CombosViewProps {
  combos: Combo[];
  completedIds: ReadonlySet<string>;
  lessonName: (conceptId: string) => string;
  onOpenLesson: (conceptId: string) => void;
}

export function CombosView({ combos, completedIds, lessonName, onOpenLesson }: CombosViewProps) {
  const isLocked = (combo: Combo) => missingRequirements(combo, completedIds).length > 0;
  const openCount = combos.filter((combo) => !isLocked(combo)).length;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="min-w-0 space-y-4">
        <p className="text-sm text-muted">{i18n.t('guide.combineSeveralConceptsInto')}</p>
        <p className="rounded-xl bg-accent/10 px-3 py-2 text-sm text-accent ring-1 ring-accent/25">
          {i18n.t('guide.combosUnlocked', { open: openCount, count: combos.length })}
        </p>
        {combos.map((combo) =>
          isLocked(combo) ? (
            <LockedComboCard key={combo.id} combo={combo} completedIds={completedIds} lessonName={lessonName} onOpenLesson={onOpenLesson} />
          ) : (
            <ComboCard key={combo.id} combo={combo} />
          ),
        )}
      </div>
      <ComboTree combos={combos} isLocked={isLocked} />
    </div>
  );
}
