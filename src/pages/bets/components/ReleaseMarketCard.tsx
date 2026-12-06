import { CalendarClock, ExternalLink } from 'lucide-react';
import type { NewsItem } from '../../../types/news';
import { consensusAgreement } from '../../../utils/polymarketMatch';
import { formatCountdown } from '../../../utils/newsRanking';
import { formatDateTime, formatNumber } from '../../../utils/format';
import { OutcomeBars } from './OutcomeBars';

const LOW_VOLUME_USD = 20_000;

const AGREEMENT_STYLES = {
  agree: { label: 'Đồng thuận với kỳ vọng', className: 'bg-profit/15 text-profit' },
  disagree: { label: 'Lệch kỳ vọng', className: 'bg-warn/15 text-warn' },
  unknown: null,
} as const;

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

  return (
    <article className="flex flex-col rounded-2xl border border-border/70 bg-surface-2/30 p-4">
      <header className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <a href={market.url ?? '#'} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-1.5 text-sm font-semibold hover:text-accent">
            {market.title}
            <ExternalLink className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
          </a>
          {event ? (
            <p className="mt-0.5 text-xs text-muted">
              Lịch: <span className="font-medium text-text">{event.currency}</span> {event.title}
            </p>
          ) : (
            <p className="mt-0.5 text-xs text-muted">Chưa khớp sự kiện trong lịch</p>
          )}
        </div>
        <span
          className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium ${
            isUpcoming ? 'bg-accent/15 text-accent' : 'bg-surface-3 text-muted'
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5" />
          {isUpcoming ? formatCountdown(resolvesAt, now) : 'Đã ra'}
        </span>
      </header>

      {event && (
        <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-xl bg-surface-2/70 p-2">
            <p className="text-[10px] text-muted">Kỳ trước</p>
            <p className="font-medium tabular-nums">{event.data.previous || '—'}</p>
          </div>
          <div className="rounded-xl bg-surface-2/70 p-2">
            <p className="text-[10px] text-muted">Kỳ vọng</p>
            <p className="font-medium tabular-nums">{forecast || '—'}</p>
          </div>
          <div className="rounded-xl bg-surface-2/70 p-2">
            <p className="text-[10px] text-muted">Thực tế</p>
            <p className="font-semibold tabular-nums">{event.data.actual || '—'}</p>
          </div>
        </div>
      )}

      <OutcomeBars outcomes={outcomes} forecast={forecast} />

      <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 text-[11px] text-muted">
        <span className={volume < LOW_VOLUME_USD ? 'text-warn' : ''}>
          Vol ${formatNumber(volume)}
          {volume < LOW_VOLUME_USD && ' · thanh khoản thấp'}
        </span>
        {agreement && <span className={`rounded-full px-2 py-0.5 font-medium ${agreement.className}`}>{agreement.label}</span>}
        <span>{formatDateTime(resolvesAt)}</span>
      </footer>
    </article>
  );
}
