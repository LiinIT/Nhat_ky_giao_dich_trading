import { CalendarClock, ExternalLink } from 'lucide-react';
import type { NewsItem } from '../../../types/news';
import { consensusAgreement, marketLean, type MarketLean } from '../../../utils/polymarketMatch';
import { formatCountdown } from '../../../utils/newsRanking';
import { formatDateTime, formatNumber } from '../../../utils/format';
import { OutcomeBars } from './OutcomeBars';
import { ReleaseScenarios } from './ReleaseScenarios';
import { rawDeviation, releaseScenarios } from '../../../utils/releaseImpact';
import { i18n } from '../../../i18n';

const LOW_VOLUME_USD = 20_000;
const MAX_OUTCOMES = 4;

const AGREEMENT_STYLES = {
  agree: { label: i18n.t('news.agreesForecast'), className: 'bg-profit/15 text-profit' },
  disagree: { label: i18n.t('news.deviatesFromForecast'), className: 'bg-warn/15 text-warn' },
  unknown: null,
} as const;

const LEAN_STYLES: Record<MarketLean, string> = {
  stronger: 'border-2 border-profit/70 bg-profit/[0.16] shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-profit)_25%,transparent)]',
  weaker: 'border-2 border-loss/70 bg-loss/[0.16] shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-loss)_25%,transparent)]',
  inline: 'border-2 border-border bg-surface-2/70',
};
const LEAN_BADGES: Record<MarketLean, string> = {
  stronger: 'bg-profit text-white',
  weaker: 'bg-loss text-white',
  inline: 'bg-surface-3 text-text',
};

function leanLabel(lean: MarketLean, basis: 'actual' | 'crowd' | null, currency: string | null | undefined): string | null {
  if (!basis) return null;
  const subject = currency ?? i18n.t('news.currency2');
  const source = basis === 'actual' ? i18n.t('news.actual') : i18n.t('news.crowdBets2');
  if (lean === 'inline') return i18n.t('news.lineForecast', { source });
  if (lean === 'stronger') return i18n.t('news.betterThanForecastStrong', { source, subject });
  return i18n.t('news.worseThanForecastWeak', { source, subject });
}

interface ReleaseMarketCardProps {
  market: NewsItem;
  event: NewsItem | undefined;
  now: number;
}

export function ReleaseMarketCard({ market, event, now }: ReleaseMarketCardProps) {
  const outcomes = market.data.outcomes ?? [];
  const volume = market.data.volume ?? 0;
  const forecast = event?.data.forecast;
  const agreement = AGREEMENT_STYLES[consensusAgreement(outcomes, forecast)];
  const resolvesAt = event?.published_at ?? market.published_at;
  const isUpcoming = new Date(resolvesAt ?? 0).getTime() > now;
  const { lean, basis } = marketLean({ eventTitle: event?.title ?? '', forecast, actual: event?.data.actual, outcomes });
  const leanText = leanLabel(lean, basis, event?.currency);
  const scenarios = releaseScenarios(event?.title ?? market.title, event?.currency);
  const deviation = rawDeviation({ category: scenarios.category, forecast, previous: event?.data.previous, actual: event?.data.actual, outcomes });

  return (
    <article className={`flex flex-col rounded-2xl border p-4 transition-colors ${LEAN_STYLES[lean]}`}>
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <a href={market.url ?? '#'} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 text-sm font-semibold hover:text-accent">
            {market.title}
            <ExternalLink className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
          </a>
          {event ? (
            <p className="mt-0.5 text-xs text-muted">
              {i18n.t('news.calendar')} <span className="font-medium text-text">{event.currency}</span> {event.title}
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-muted">{i18n.t('news.notMatchedCalendarEvent')}</p>
          )}
        </div>
        <span
          className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium ${
            isUpcoming ? 'bg-accent/15 text-accent' : 'bg-surface-3 text-muted'
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5" />
          {isUpcoming ? formatCountdown(resolvesAt, now) : i18n.t('news.released')}
        </span>
      </header>

      {event && (
        <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-xl bg-surface/80 p-2 ring-1 ring-border/50">
            <p className="text-[10px] text-muted">{i18n.t('news.previous')}</p>
            <p className="font-medium tabular-nums">{event.data.previous || '—'}</p>
          </div>
          <div className="rounded-xl bg-surface/80 p-2 ring-1 ring-border/50">
            <p className="text-[10px] text-muted">{i18n.t('news.forecast')}</p>
            <p className="font-medium tabular-nums">{forecast || '—'}</p>
          </div>
          <div className="rounded-xl bg-surface/80 p-2 ring-1 ring-border/50">
            <p className="text-[10px] text-muted">{i18n.t('news.actual')}</p>
            <p className="font-semibold tabular-nums">{event.data.actual || '—'}</p>
          </div>
        </div>
      )}

      {leanText && (
        <p className={`mb-3 inline-block rounded-lg px-2 py-1 text-xs font-semibold ${LEAN_BADGES[lean]}`}>{leanText}</p>
      )}
      <ReleaseScenarios scenarios={scenarios} deviation={deviation} />
      <OutcomeBars outcomes={outcomes} forecast={forecast} limit={MAX_OUTCOMES} />

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 text-[11px] text-muted">
        <span className={volume < LOW_VOLUME_USD ? 'text-warn' : ''}>
          Vol ${formatNumber(volume)}
          {volume < LOW_VOLUME_USD && i18n.t('news.lowLiquidity')}
        </span>
        {agreement && <span className={`rounded-full px-2 py-0.5 font-medium ${agreement.className}`}>{agreement.label}</span>}
        <span>{formatDateTime(resolvesAt)}</span>
      </footer>
    </article>
  );
}
