import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { NewsItem } from '../../../types/news';
import { Card } from '../../../components/Card';
import { featuredReleaseMarkets } from '../../../utils/marketPulse';
import { formatCountdown } from '../../../utils/newsRanking';
import { formatNumber } from '../../../utils/format';
import { i18n } from '../../../i18n';

const MAX_MARKETS = 5;

export function FeaturedOddsCard({ news, now }: { news: NewsItem[]; now: number }) {
  const markets = useMemo(() => featuredReleaseMarkets(news, now, MAX_MARKETS), [news, now]);

  return (
    <Card
      title={i18n.t('news.featuredPolymarketOdds')}
      actions={
        <Link to="/bets" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
          {i18n.t('news.bets')} <ArrowRight className="h-3 w-3" />
        </Link>
      }
    >
      {markets.length === 0 ? (
        <p className="text-sm text-muted">{i18n.t('news.noUpcomingNewsMarkets')}</p>
      ) : (
        <ul className="space-y-2">
          {markets.map(({ market, topLabel, topProbability }) => (
            <li key={market.id}>
              <a href={market.url ?? '#'} target="_blank" rel="noreferrer" className="block rounded-2xl bg-surface-2/60 p-3 transition-colors hover:bg-surface-2">
                <p className="truncate text-sm font-medium">{market.title}</p>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span>
                    <span className="font-semibold text-accent">{topLabel}</span> · {Math.round(topProbability * 100)}%
                  </span>
                  <span className="text-muted">{i18n.t('news.left', { now: formatCountdown(market.published_at, now), volume: formatNumber(market.data.volume ?? 0) })}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-3">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${topProbability * 100}%` }} />
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
