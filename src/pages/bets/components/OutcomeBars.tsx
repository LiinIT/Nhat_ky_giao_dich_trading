import type { MarketOutcome } from '../../../types/news';
import { isOutcomeMatchingForecast, mostLikelyOutcomes, topOutcome } from '../../../utils/polymarketMatch';
import { i18n } from '../../../i18n';

interface OutcomeBarsProps {
  outcomes: MarketOutcome[];
  forecast?: string;
  limit?: number;
}

export function OutcomeBars({ outcomes, forecast, limit }: OutcomeBarsProps) {
  const shown = limit ? mostLikelyOutcomes(outcomes, limit) : outcomes;
  const top = topOutcome(shown);
  const maxProbability = Math.max(top?.probability ?? 0, 0.01);

  return (
    <ul className="space-y-1.5">
      {shown.map((outcome) => {
        const isTop = outcome === top;
        const isForecast = isOutcomeMatchingForecast(outcome, forecast);
        return (
          <li key={outcome.label} className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-2 text-xs">
            <div>
              <span className={`flex items-center gap-1.5 truncate ${isTop ? 'font-semibold text-accent' : ''}`}>
                {outcome.label}
                {isForecast && <span className="rounded bg-warn/15 px-1 text-[9px] font-medium text-warn">{i18n.t('news.forecast3')}</span>}
              </span>
              <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                <div
                  className={`h-full rounded-full ${isTop ? 'bg-accent' : 'bg-accent/50'}`}
                  style={{ width: `${(outcome.probability / maxProbability) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-right font-medium tabular-nums">{Math.round(outcome.probability * 100)}%</span>
          </li>
        );
      })}
    </ul>
  );
}
