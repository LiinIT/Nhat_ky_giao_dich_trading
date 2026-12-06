import { GraduationCap } from 'lucide-react';
import { i18n } from '../../../i18n';

export function CourseProgress({ learned, total }: { learned: number; total: number }) {
  const percent = total ? Math.round((learned / total) * 100) : 0;
  return (
    <div className="flex min-w-[220px] items-center gap-3 rounded-2xl bg-surface/80 px-3 py-2 ring-1 ring-border/50">
      <GraduationCap className="h-5 w-5 shrink-0 text-accent" />
      <div className="min-w-0 flex-1">
        <div className="flex justify-between text-xs">
          <span className="text-muted">{i18n.t('guide.progress')}</span>
          <span className="font-semibold tabular-nums">
            {learned}/{total} · {percent}%
          </span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-3">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${percent}%` }} />
        </div>
      </div>
    </div>
  );
}
