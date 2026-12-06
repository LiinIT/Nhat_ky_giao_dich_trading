import type { EventPriority } from '../../../utils/eventPriority';

const BASIS_LABELS = { actual: 'theo thực tế', ai: 'theo AI', forecast: 'theo kỳ vọng' } as const;

export function PriorityChip({ priority }: { priority: EventPriority | null }) {
  if (!priority) return <span className="text-muted">—</span>;
  const isBuy = priority.side === 'buy';
  const isConfirmed = priority.basis === 'actual';
  const tone = isBuy ? 'text-profit' : 'text-loss';
  const fill = isBuy ? 'bg-profit/15 ring-profit/40' : 'bg-loss/15 ring-loss/40';

  return (
    <div className="flex flex-col items-start gap-0.5">
      <span
        className={`rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${tone} ${
          isConfirmed ? fill : 'ring-1 ring-current/30'
        }`}
      >
        {isBuy ? 'BUY' : 'SELL'} {priority.currency}
      </span>
      <span className="text-[10px] text-muted">{BASIS_LABELS[priority.basis]}</span>
    </div>
  );
}
