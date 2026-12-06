import type { NewsListProps } from './newsListProps';
import { ReviewCell } from './ReviewCell';
import { BiasSuggestion } from './BiasSuggestion';
import { formatDate, formatNumber } from '../../../utils/format';

const MAX_OUTCOMES = 4;

export function PredictionMarketList({ items, reviewsByNewsId, onReview }: NewsListProps) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {items.map((market) => (
        <article key={market.id} className="flex flex-col rounded-2xl border border-border p-3">
          <a href={market.url ?? '#'} target="_blank" rel="noreferrer" className="text-sm font-medium hover:text-accent">
            {market.title}
          </a>
          <div className="mt-3 space-y-2">
            {(market.data.outcomes ?? []).slice(0, MAX_OUTCOMES).map((outcome) => (
              <div key={outcome.label}>
                <div className="flex justify-between text-xs">
                  <span className="truncate pr-2">{outcome.label}</span>
                  <span className="font-medium">{Math.round(outcome.probability * 100)}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded bg-surface-2">
                  <div className="h-full bg-accent" style={{ width: `${outcome.probability * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3"><BiasSuggestion item={market} /></div>
          <footer className="mt-auto flex items-center justify-between pt-3 text-xs text-muted">
            <span>Vol ${formatNumber(market.data.volume ?? 0)} · Kết thúc {formatDate(market.published_at)}</span>
            <ReviewCell item={market} review={reviewsByNewsId.get(market.id)} onReview={onReview} />
          </footer>
        </article>
      ))}
    </div>
  );
}
