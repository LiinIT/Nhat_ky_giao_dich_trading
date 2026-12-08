import { useMemo } from 'react';
import type { Combo } from '../../../types/course';
import { missingRequirements, sortCombosByUnlock } from '../../../utils/courseLock';
import { ComboCard } from './ComboCard';
import { ComboTree } from './ComboTree';
import { ComboGroupHeading } from './ComboGroupHeading';
import { LockedComboCard } from './LockedComboCard';
import { i18n } from '../../../i18n';

interface CombosViewProps {
  combos: Combo[];
  lessonOrder: string[];
  completedIds: ReadonlySet<string>;
  lessonName: (conceptId: string) => string;
  onOpenLesson: (conceptId: string) => void;
}

export function CombosView({ combos, lessonOrder, completedIds, lessonName, onOpenLesson }: CombosViewProps) {
  const isLocked = (combo: Combo) => missingRequirements(combo, completedIds).length > 0;
  const sorted = useMemo(() => sortCombosByUnlock(combos, lessonOrder, completedIds), [combos, lessonOrder, completedIds]);
  const openCombos = sorted.filter((combo) => !isLocked(combo));
  const lockedCombos = sorted.filter(isLocked);
  const openCount = openCombos.length;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_16rem]">
      <div className="min-w-0 space-y-4">
        <p className="text-sm text-muted">{i18n.t('guide.combineSeveralConceptsInto')}</p>
        <p className="rounded-xl bg-accent/10 px-3 py-2 text-sm text-accent ring-1 ring-accent/25">
          {i18n.t('guide.combosUnlocked', { open: openCount, count: combos.length })}
        </p>
        {openCombos.length > 0 && <ComboGroupHeading label={i18n.t('guide.combosOpenGroup', { count: openCombos.length })} />}
        {openCombos.map((combo) => (
          <ComboCard key={combo.id} combo={combo} />
        ))}
        {lockedCombos.length > 0 && <ComboGroupHeading label={i18n.t('guide.combosLockedGroup', { count: lockedCombos.length })} />}
        {lockedCombos.map((combo) => (
          <LockedComboCard key={combo.id} combo={combo} completedIds={completedIds} lessonName={lessonName} onOpenLesson={onOpenLesson} />
        ))}
      </div>
      <ComboTree combos={sorted} isLocked={isLocked} />
    </div>
  );
}
