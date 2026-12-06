import { Check, Loader2 } from 'lucide-react';
import type { NewsItem } from '../../../types/news';
import { isAwaitingActual } from '../../../utils/eventPriority';
import { currentIntlLocale } from '../../../i18n';
import { i18n } from '../../../i18n';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

function formatRemaining(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(ms / DAY_MS);
  const hours = Math.floor((ms % DAY_MS) / HOUR_MS);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}n ${hours}h`;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function urgencyClass(ms: number): string {
  if (ms <= HOUR_MS) return 'bg-loss/15 text-loss';
  if (ms <= 6 * HOUR_MS) return 'bg-warn/15 text-warn';
  return 'bg-surface-3 text-muted';
}

export function EventCountdown({ event, now }: { event: NewsItem; now: number }) {
  const time = new Date(event.published_at ?? 0);
  const clock = time.toLocaleTimeString(currentIntlLocale(), { hour: '2-digit', minute: '2-digit' });
  const remaining = time.getTime() - now;

  if (remaining > 0) {
    return (
      <div className="flex flex-col items-start gap-0.5">
        <span className={`rounded-lg px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${urgencyClass(remaining)}`}>
          {formatRemaining(remaining)}
        </span>
        <span className="text-[11px] text-muted">{clock}</span>
      </div>
    );
  }
  if (isAwaitingActual(event, now)) {
    return (
      <div className="flex flex-col items-start gap-0.5">
        <span className="inline-flex items-center gap-1 rounded-lg bg-accent/15 px-2 py-0.5 text-xs text-accent">
          <Loader2 className="h-3 w-3 animate-spin" /> {i18n.t('news.awaitingData')}
        </span>
        <span className="text-[11px] text-muted">{clock}</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-0.5 text-muted">
      <span className="inline-flex items-center gap-1 text-xs">
        <Check className="h-3 w-3" /> {i18n.t('news.released')}
      </span>
      <span className="text-[11px]">{clock}</span>
    </div>
  );
}
