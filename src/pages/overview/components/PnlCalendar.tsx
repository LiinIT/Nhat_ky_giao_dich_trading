import { useTranslation } from 'react-i18next';
import { useMemo, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { Trade } from '../../../types/trade';
import { dailyResults, dayDisplay, localDateKey, type DailyResult, type DayDisplay, type DayTone } from '../../../utils/stats';
import { formatCompactMoney, formatSigned, formatSignedMoney } from '../../../utils/format';

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const TONE_COLOR: Record<DayTone, string> = {
  profit: 'var(--color-profit)',
  loss: 'var(--color-loss)',
  flat: 'var(--color-muted)',
};
const MIN_FILL_PERCENT = 18;
const FILL_RANGE_PERCENT = 55;
const FLAT_FILL_PERCENT = 20;

function rLabel(day: DailyResult, display: DayDisplay): string {
  if (!display.isRDetermined) return '-R';
  return `${formatSigned(day.totalR, 'R')}${display.isRPartial ? '*' : ''}`;
}

function cellStyle(display: DayDisplay): CSSProperties {
  const percent = display.tone === 'flat' ? FLAT_FILL_PERCENT : Math.round(MIN_FILL_PERCENT + display.intensity * FILL_RANGE_PERCENT);
  return { background: `color-mix(in srgb, ${TONE_COLOR[display.tone]} ${percent}%, transparent)` };
}

function buildMonthCells(year: number, month: number): (Date | null)[] {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];
}

interface PnlCalendarProps {
  trades: Trade[];
  year: number;
  month: number;
  currency: string;
  onSelectDay: (dateKey: string) => void;
}

export function PnlCalendar({ trades, year, month, currency, onSelectDay }: PnlCalendarProps) {
  const { t } = useTranslation();
  const days = useMemo(() => dailyResults(trades), [trades]);
  const cells = useMemo(() => buildMonthCells(year, month), [year, month]);
  const todayKey = localDateKey(new Date().toISOString());

  return (
    <motion.div key={`${year}-${month}`} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-7 gap-1.5">
      {WEEKDAY_HEADERS.map((day) => (
        <span key={day} className="pb-1 text-center text-[11px] text-muted">{day}</span>
      ))}
      {cells.map((date, index) => {
        if (!date) return <span key={`empty-${index}`} />;
        const key = localDateKey(date.toISOString());
        const day = days.get(key);
        const display = day ? dayDisplay(day) : null;
        return (
          <button
            type="button"
            key={key}
            disabled={!day}
            onClick={() => onSelectDay(key)}
            title={day && display ? `${t('overview.dayCellTrades', { count: day.trades })} · ${rLabel(day, display)} · ${formatSignedMoney(day.pnl, currency)}${day.missingR ? ` · ${t('overview.dayCellMissingR', { count: day.missingR })}` : ''}` : undefined}
            style={display ? cellStyle(display) : undefined}
            className={`flex min-h-14 min-w-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-surface-2/60 px-0.5 py-1 text-[11px] leading-tight transition-transform enabled:cursor-pointer enabled:hover:scale-105 enabled:hover:ring-1 enabled:hover:ring-accent/60 ${
              key === todayKey ? 'ring-1 ring-accent' : ''
            }`}
          >
            <span className="text-muted">{date.getDate()}</span>
            {day && display && (
              <>
                <span className={`max-w-full truncate font-semibold ${display.isRDetermined ? 'text-text' : 'text-warn'}`}>{rLabel(day, display)}</span>
                <span className="max-w-full truncate text-[10px] text-text/80">{formatCompactMoney(day.pnl, currency)}</span>
              </>
            )}
          </button>
        );
      })}
    </motion.div>
  );
}
