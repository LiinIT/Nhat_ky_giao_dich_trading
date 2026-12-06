import { useMemo } from 'react';
import type { NewsItem } from '../../../types/news';
import { Card } from '../../../components/Card';
import { currencyStrength } from '../../../utils/marketPulse';
import { startOfWeek } from '../../../utils/eventPriority';

const WEEK_MS = 7 * 86_400_000;

export function CurrencyStrengthCard({ news, now }: { news: NewsItem[]; now: number }) {
  const rows = useMemo(() => {
    const from = startOfWeek(new Date(now)).getTime();
    return currencyStrength(news, from, from + WEEK_MS);
  }, [news, now]);
  const maxScore = Math.max(...rows.map((row) => Math.abs(row.score)), 1);

  return (
    <Card title="Sức mạnh tiền tệ tuần này">
      {rows.length === 0 ? (
        <p className="text-sm text-muted">Chưa đủ dữ liệu lịch kinh tế (High/Medium) trong tuần.</p>
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => {
            const width = (Math.abs(row.score) / maxScore) * 50;
            const isStrong = row.score >= 0;
            return (
              <li key={row.currency} className="grid grid-cols-[44px_1fr_64px] items-center gap-2 text-xs">
                <span className="font-semibold">{row.currency}</span>
                <div className="relative h-2.5 rounded-full bg-surface-3/60">
                  <span className="absolute inset-y-0 left-1/2 w-px bg-border" />
                  <span
                    className={`absolute inset-y-0 rounded-full ${isStrong ? 'bg-profit' : 'bg-loss'}`}
                    style={isStrong ? { left: '50%', width: `${width}%` } : { right: '50%', width: `${width}%` }}
                  />
                </div>
                <span className={`text-right tabular-nums ${isStrong ? 'text-profit' : 'text-loss'}`}>
                  {row.strong}↑ {row.weak}↓
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-[11px] text-muted">
        Tổng hợp tin High/Medium: số liệu thực tế so với kỳ vọng (trọng số ×2), tin chưa ra dùng kỳ vọng so với kỳ trước. Không dùng AI.
      </p>
    </Card>
  );
}
