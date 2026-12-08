import { useMemo } from 'react';
import { ListTree } from 'lucide-react';
import { useActiveSection } from '../../../hooks/useActiveSection';
import { log } from '../../../lib/logger';
import type { Combo } from '../../../types/course';
import { comboAnchorId } from '../../../utils/courseAnchors';
import { ComboTreeGroup } from './ComboTreeGroup';
import { i18n } from '../../../i18n';

const LEVELS: Combo['level'][] = ['Cốt lõi', 'Chuyên sâu'];

export function ComboTree({ combos, isLocked }: { combos: Combo[]; isLocked: (combo: Combo) => boolean }) {
  const anchorIds = useMemo(() => combos.map((combo) => comboAnchorId(combo.id)), [combos]);
  const activeAnchorId = useActiveSection(anchorIds);

  const jumpTo = (comboId: string) => {
    log.d(`[ComboTree] jump to=${comboId}`);
    document.getElementById(comboAnchorId(comboId))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <aside className="hidden xl:block">
      <nav aria-label={i18n.t('guide.setupIndex')} className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl bg-surface/80 p-3 ring-1 ring-border/50">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-accent">
          <ListTree className="h-3.5 w-3.5" /> {i18n.t('guide.contents', { count: combos.length })}
        </p>
        {LEVELS.map((level) => (
          <ComboTreeGroup
            key={level}
            level={level}
            combos={combos.filter((combo) => combo.level === level)}
            isLocked={isLocked}
            activeAnchorId={activeAnchorId}
            onSelect={jumpTo}
          />
        ))}
      </nav>
    </aside>
  );
}
