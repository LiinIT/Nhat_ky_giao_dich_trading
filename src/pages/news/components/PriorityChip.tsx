import { TrendingDown, TrendingUp } from 'lucide-react';
import type { EventPriority } from '../../../utils/eventPriority';
import { i18n } from '../../../i18n';

const BASIS_LABELS = { actual: i18n.t('news.actual2'), ai: i18n.t('news.aiForecast2'), crowd: i18n.t('news.crowdBets'), forecast: i18n.t('news.forecast2') } as const;

export function PriorityChip({ priority }: { priority: EventPriority | null }) {
  if (!priority) return <span className="text-muted">—</span>;
  const isStrong = priority.strength === 'strong';
  const isConfirmed = priority.basis === 'actual';
  const Icon = isStrong ? TrendingUp : TrendingDown;
  const tone = isStrong ? 'text-profit' : 'text-loss';
  const fill = isStrong ? 'bg-profit/15' : 'bg-loss/15';

  return (
    <div className="flex flex-col items-start gap-0.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${tone} ${
          isConfirmed ? fill : 'ring-1 ring-current/30'
        }`}
        title={isStrong ? i18n.t('news.strengthens', { currency: priority.currency, basis: BASIS_LABELS[priority.basis] }) : i18n.t('news.weakens', { currency: priority.currency, basis: BASIS_LABELS[priority.basis] })}
      >
        <Icon className="h-3.5 w-3.5" />
        {priority.currency} {isStrong ? i18n.t('news.strong') : i18n.t('news.weak')}
      </span>
      <span className="text-[10px] text-muted">{BASIS_LABELS[priority.basis]}</span>
    </div>
  );
}
