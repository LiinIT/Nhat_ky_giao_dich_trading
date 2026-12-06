import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { Clock3 } from 'lucide-react';
import { useNow } from '../../../hooks/useNow';
import { FOREX_SESSIONS, VN_TIME_ZONE, openSessionNames, sessionWindow, vnMinutesOfDay } from '../../../utils/marketSessions';
import { SessionTimelineRow } from './SessionTimelineRow';
import { currentIntlLocale } from '../../../i18n';

const TICK_MS = 1_000;
const MINUTES_PER_DAY = 1440;
const HOUR_TICKS = [0, 3, 6, 9, 12, 15, 18, 21, 24];

export function MarketSessionsClock() {
  const { t } = useTranslation();
  const now = useNow(TICK_MS);
  const minuteBucket = Math.floor(now / 60_000);
  const windows = useMemo(
    () => FOREX_SESSIONS.map((session) => sessionWindow(session, minuteBucket * 60_000)),
    [minuteBucket],
  );
  const openNames = openSessionNames(windows);
  const clock = new Date(now).toLocaleTimeString(currentIntlLocale(), { timeZone: VN_TIME_ZONE, hour12: false });
  const dateLabel = new Date(now).toLocaleDateString(currentIntlLocale(), { timeZone: VN_TIME_ZONE, weekday: 'long', day: '2-digit', month: '2-digit' });
  const nowPercent = (vnMinutesOfDay(now) / MINUTES_PER_DAY) * 100;

  return (
    <section className="mb-4 rounded-3xl bg-surface/80 p-4 ring-1 ring-white/[0.04] backdrop-blur-sm">
      <div className="grid items-center gap-4 md:grid-cols-[180px_1fr]">
        <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1">
          <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-muted">
            <Clock3 className="h-3.5 w-3.5" /> {t('overview.vnTime')}
          </p>
          <p className="font-mono text-2xl font-semibold tabular-nums">{clock}</p>
          <div className="text-[11px] text-muted md:mt-1">
            <p className="capitalize">{dateLabel} · UTC+7</p>
            <p className={openNames.length ? 'text-profit' : 'text-warn'}>
              {openNames.length ? t('overview.openSessions', { names: openNames.join(', ') }) : t('overview.forexClosed')}
            </p>
            {openNames.length >= 2 && <p className="text-accent">{t('overview.overlap')}</p>}
          </div>
        </div>

        <div className="relative space-y-2">
          <div className="grid grid-cols-[64px_minmax(0,1fr)_70px] sm:grid-cols-[88px_minmax(0,1fr)_112px] gap-3 text-[9px] text-muted">
            <span />
            <div className="relative h-3">
              {HOUR_TICKS.map((hour) => (
                <span key={hour} className="absolute -translate-x-1/2 tabular-nums" style={{ left: `${(hour / 24) * 100}%` }}>
                  {hour}h
                </span>
              ))}
            </div>
            <span />
          </div>
          {windows.map((window) => (
            <SessionTimelineRow key={window.session.id} window={window} now={now} />
          ))}
          <div className="pointer-events-none absolute inset-y-0 grid w-full grid-cols-[64px_minmax(0,1fr)_70px] sm:grid-cols-[88px_minmax(0,1fr)_112px] gap-3">
            <span />
            <div className="relative">
              <span className="absolute inset-y-0 w-px bg-text/70" style={{ left: `${nowPercent}%` }}>
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-text" />
              </span>
            </div>
            <span />
          </div>
        </div>
      </div>
    </section>
  );
}
