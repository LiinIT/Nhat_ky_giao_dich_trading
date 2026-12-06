import { useMemo, useState } from 'react';
import type { NewsListProps } from './newsListProps';
import { BiasBadge } from '../../../components/Badges';
import { ReviewCell } from './ReviewCell';
import { formatDateTime } from '../../../utils/format';

const IMPACT_STYLES: Record<string, string> = {
  High: 'bg-loss',
  Medium: 'bg-warn',
  Low: 'bg-profit',
};

export function EconomicCalendar({ items, reviewsByNewsId, onReview }: NewsListProps) {
  const [isHighImpactOnly, setIsHighImpactOnly] = useState(false);
  const events = useMemo(() => {
    const sorted = [...items].sort((a, b) => (a.published_at ?? '').localeCompare(b.published_at ?? ''));
    return isHighImpactOnly ? sorted.filter((item) => item.impact === 'High') : sorted;
  }, [items, isHighImpactOnly]);

  return (
    <>
      <label className="mb-3 flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={isHighImpactOnly} onChange={(e) => setIsHighImpactOnly(e.target.checked)} />
        Chỉ tin quan trọng (High impact)
      </label>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted">
            <tr className="border-b border-border">
              <th className="py-2 pr-3 font-medium">Thời gian</th>
              <th className="py-2 pr-3 font-medium">Tiền tệ</th>
              <th className="py-2 pr-3 font-medium">Sự kiện</th>
              <th className="py-2 pr-3 text-right font-medium">Dự báo</th>
              <th className="py-2 pr-3 text-right font-medium">Kỳ trước</th>
              <th className="py-2 pr-3 font-medium">Gợi ý tự động</th>
              <th className="py-2 font-medium">Đánh giá của bạn</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-b border-border/50">
                <td className="whitespace-nowrap py-2 pr-3 text-muted">{formatDateTime(event.published_at)}</td>
                <td className="py-2 pr-3">
                  <span className="flex items-center gap-2 font-medium">
                    <span className={`h-2 w-2 rounded-full ${IMPACT_STYLES[event.impact ?? ''] ?? 'bg-muted'}`} title={event.impact ?? ''} />
                    {event.currency}
                  </span>
                </td>
                <td className="py-2 pr-3">{event.title}</td>
                <td className="py-2 pr-3 text-right">{event.data.forecast || '—'}</td>
                <td className="py-2 pr-3 text-right text-muted">{event.data.previous || '—'}</td>
                <td className="py-2 pr-3">{event.auto_bias ? <BiasBadge bias={event.auto_bias} /> : '—'}</td>
                <td className="py-2"><ReviewCell item={event} review={reviewsByNewsId.get(event.id)} onReview={onReview} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
