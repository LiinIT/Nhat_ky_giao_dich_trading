import { TrendingDown, TrendingUp } from 'lucide-react';
import type { EventPriority } from '../../../utils/eventPriority';

const BASIS_LABELS = { actual: 'theo thực tế', ai: 'AI dự báo', crowd: 'đám đông cược', forecast: 'theo kỳ vọng' } as const;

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
        title={`${priority.currency} ${isStrong ? 'mạnh lên' : 'yếu đi'} (${BASIS_LABELS[priority.basis]})`}
      >
        <Icon className="h-3.5 w-3.5" />
        {priority.currency} {isStrong ? 'mạnh' : 'yếu'}
      </span>
      <span className="text-[10px] text-muted">{BASIS_LABELS[priority.basis]}</span>
    </div>
  );
}
