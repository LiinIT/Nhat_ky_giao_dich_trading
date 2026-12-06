import { useTranslation } from 'react-i18next';
import type { SessionWindow } from '../../../utils/marketSessions';
import { formatDuration, formatVnClock, vnMinutesOfDay } from '../../../utils/marketSessions';

const MINUTES_PER_DAY = 1440;

function segmentsOf(window: SessionWindow): [number, number][] {
  const start = vnMinutesOfDay(window.start);
  const end = vnMinutesOfDay(window.end);
  return end > start ? [[start, end]] : [[start, MINUTES_PER_DAY], [0, end]];
}

export function SessionTimelineRow({ window, now }: { window: SessionWindow; now: number }) {
  const { t } = useTranslation();
  const color = `var(${window.session.colorVar})`;
  const status = window.isOpen ? t('overview.sessionEndsIn', { duration: formatDuration(window.end - now) }) : t('overview.sessionStartsIn', { duration: formatDuration(window.start - now) });

  return (
    <div className="grid grid-cols-[64px_minmax(0,1fr)_70px] sm:grid-cols-[88px_minmax(0,1fr)_112px] items-center gap-3 text-xs">
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 font-medium">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
          {window.session.name}
        </p>
        <p className="pl-3.5 text-[10px] text-muted tabular-nums">
          {formatVnClock(window.start)}–{formatVnClock(window.end)}
        </p>
      </div>
      <div className="relative h-2.5 rounded-full bg-surface-3/70">
        {segmentsOf(window).map(([from, to]) => (
          <span
            key={from}
            className="absolute inset-y-0 rounded-full transition-opacity"
            style={{
              left: `${(from / MINUTES_PER_DAY) * 100}%`,
              width: `${((to - from) / MINUTES_PER_DAY) * 100}%`,
              background: color,
              opacity: window.isOpen ? 0.9 : 0.35,
            }}
          />
        ))}
      </div>
      <span
        className={`justify-self-end truncate rounded-full px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap sm:px-2 ${
          window.isOpen ? 'bg-profit/15 text-profit' : 'bg-surface-3 text-muted'
        }`}
      >
        <span className="hidden sm:inline">{window.isOpen ? t('overview.sessionOpen') : t('overview.sessionClosed')} · </span>
        {status}
      </span>
    </div>
  );
}
