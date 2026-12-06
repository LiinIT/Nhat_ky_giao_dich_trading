import { useMemo } from 'react';
import { RefreshCcw, ThumbsUp } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import type { TradingReview } from '../../../types/journal';
import { computeStats } from '../../../utils/stats';
import { formatDate, formatPercent, formatSigned, valueTone } from '../../../utils/format';
import { i18n } from '../../../i18n';

interface ReviewItemProps {
  review: TradingReview;
  trades: Trade[];
  onDelete: () => void;
}

export function ReviewItem({ review, trades, onDelete }: ReviewItemProps) {
  const periodStats = useMemo(() => {
    const start = new Date(`${review.period_start}T00:00:00`).getTime();
    const end = new Date(`${review.period_end}T23:59:59`).getTime();
    return computeStats(trades.filter((t) => {
      const time = new Date(t.traded_at).getTime();
      return time >= start && time <= end;
    }));
  }, [review, trades]);

  return (
    <article className="rounded-2xl border border-border p-3 text-sm">
      <header className="mb-2 flex flex-wrap items-center gap-3">
        <span className="font-medium">{formatDate(review.period_start)} → {formatDate(review.period_end)}</span>
        <span className="text-xs text-muted">{i18n.t('analysis.tradesWr', { closedTrades: periodStats.closedTrades, winRate: formatPercent(periodStats.winRate) })}</span>
        <span className={`text-xs font-medium ${valueTone(periodStats.totalR)}`}>{formatSigned(periodStats.totalR, 'R')}</span>
        {review.discipline_score && <span className="text-xs text-warn">{i18n.t('analysis.discipline10', { disciplineScore: review.discipline_score })}</span>}
        <button className="ml-auto text-xs text-muted hover:text-loss" onClick={onDelete}>{i18n.t('analysis.delete')}</button>
      </header>
      {review.went_well && <p><span className="inline-flex items-center gap-1 text-profit"><ThumbsUp className="h-3.5 w-3.5" /> {i18n.t('analysis.wentWell')}</span> {review.went_well}</p>}
      {review.to_improve && <p className="mt-1"><span className="inline-flex items-center gap-1 text-warn"><RefreshCcw className="h-3.5 w-3.5" /> {i18n.t('analysis.improve2')}</span> {review.to_improve}</p>}
    </article>
  );
}
