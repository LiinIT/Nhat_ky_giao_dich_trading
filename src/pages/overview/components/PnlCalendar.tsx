import { useMemo, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { Trade } from '../../../types/trade';
import { dailyResults, localDateKey, type DailyResult } from '../../../utils/stats';
import { formatCompactMoney, formatSigned, formatSignedMoney } from '../../../utils/format';

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MAX_INTENSITY_R = 3;

function dayTone(day: DailyResult): number {
  return day.missingR === day.trades ? day.pnl : day.totalR;
}

function rLabel(day: DailyResult): string {
  if (day.missingR === day.trades) return '-R';
  return `${formatSigned(day.totalR, 'R')}${day.missingR ? '*' : ''}`;
}

function cellStyle(totalR: number | undefined): CSSProperties {
  if (totalR === undefined) return {};
  const percent = Math.round((0.18 + Math.min(Math.abs(totalR) / MAX_INTENSITY_R, 1) * 0.55) * 100);
  if (totalR > 0) return { background: `color-mix(in srgb, var(--color-profit) ${percent}%, transparent)` };
  if (totalR < 0) return { background: `color-mix(in srgb, var(--color-loss) ${percent}%, transparent)` };
  return { background: 'color-mix(in srgb, var(--color-muted) 20%, transparent)' };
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
        return (
          <button
            type="button"
            key={key}
            disabled={!day}
            onClick={() => onSelectDay(key)}
            title={day ? `${day.trades} lệnh · ${rLabel(day)} · ${formatSignedMoney(day.pnl, currency)}${day.missingR ? ` · ${day.missingR} lệnh chưa có R` : ''}` : undefined}
            style={cellStyle(day ? dayTone(day) : undefined)}
            className={`flex min-h-14 min-w-0 flex-col items-center justify-center overflow-hidden rounded-xl bg-surface-2/60 px-0.5 py-1 text-[11px] leading-tight transition-transform enabled:cursor-pointer enabled:hover:scale-105 enabled:hover:ring-1 enabled:hover:ring-accent/60 ${
              key === todayKey ? 'ring-1 ring-accent' : ''
            }`}
          >
            <span className="text-muted">{date.getDate()}</span>
            {day && (
              <>
                <span className={`max-w-full truncate font-semibold ${day.missingR === day.trades ? 'text-warn' : 'text-text'}`}>{rLabel(day)}</span>
                <span className="max-w-full truncate text-[10px] text-text/80">{formatCompactMoney(day.pnl, currency)}</span>
              </>
            )}
          </button>
        );
      })}
    </motion.div>
  );
}
