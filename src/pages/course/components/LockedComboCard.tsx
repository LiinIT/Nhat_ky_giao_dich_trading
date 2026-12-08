import { CheckCircle2, Lock } from 'lucide-react';
import { Card } from '../../../components/Card';
import type { Combo } from '../../../types/course';
import { comboAnchorId } from '../../../utils/courseAnchors';
import { i18n } from '../../../i18n';
import { displayValue } from '../../../i18n/valueLabels';

interface LockedComboCardProps {
  combo: Combo;
  completedIds: ReadonlySet<string>;
  lessonName: (conceptId: string) => string;
  onOpenLesson: (conceptId: string) => void;
}

export function LockedComboCard({ combo, completedIds, lessonName, onOpenLesson }: LockedComboCardProps) {
  return (
    <div id={comboAnchorId(combo.id)} className="scroll-mt-24">
      <Card>
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <Lock className="h-4 w-4 text-muted" />
          <h3 className="font-semibold text-muted">{combo.name}</h3>
          <span className="rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-semibold text-muted">{displayValue(combo.level)}</span>
        </div>
        <p className="mb-2 text-sm text-muted">{i18n.t('guide.comboNeedsLessons')}</p>
        <ul className="flex flex-wrap gap-1.5">
          {combo.requires.map((conceptId) => {
            const isDone = completedIds.has(conceptId);
            return (
              <li key={conceptId}>
                <button
                  type="button"
                  onClick={() => onOpenLesson(conceptId)}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${isDone ? 'bg-profit/10 text-profit ring-profit/30' : 'bg-surface-2 text-muted ring-border/50 hover:text-text'}`}
                >
                  {isDone ? <CheckCircle2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                  {lessonName(conceptId)}
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
