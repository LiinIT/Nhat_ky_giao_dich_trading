import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import type { Trade } from '../../../types/trade';
import { dailyResults, localDateKey } from '../../../utils/stats';
import { formatSigned } from '../../../utils/format';

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const MAX_INTENSITY_R = 3;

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

export function PnlCalendar({ trades }: { trades: Trade[] }) {
  const [cursor, setCursor] = useState(() => new Date());
  const days = useMemo(() => dailyResults(trades), [trades]);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const cells = useMemo(() => buildMonthCells(year, month), [year, month]);
  const todayKey = localDateKey(new Date().toISOString());
  const monthTotal = cells.reduce((sum, date) => sum + (date ? days.get(localDateKey(date.toISOString()))?.totalR ?? 0 : 0), 0);

  const shiftMonth = (delta: number) => setCursor(new Date(year, month + delta, 1));

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button className="btn-ghost h-8 w-8 p-0" onClick={() => shiftMonth(-1)} aria-label="Tháng trước"><ChevronLeft className="h-4 w-4" /></button>
        <div className="text-center">
          <p className="text-sm font-medium">Tháng {month + 1}/{year}</p>
          <p className={`text-xs ${monthTotal >= 0 ? 'text-profit' : 'text-loss'}`}>{formatSigned(Math.round(monthTotal * 100) / 100, 'R')}</p>
        </div>
        <button className="btn-ghost h-8 w-8 p-0" onClick={() => shiftMonth(1)} aria-label="Tháng sau"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <motion.div key={`${year}-${month}`} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-7 gap-1.5">
        {WEEKDAY_HEADERS.map((day) => (
          <span key={day} className="pb-1 text-center text-[11px] text-muted">{day}</span>
        ))}
        {cells.map((date, index) => {
          if (!date) return <span key={`empty-${index}`} />;
          const key = localDateKey(date.toISOString());
          const day = days.get(key);
          return (
            <div
              key={key}
              title={day ? `${day.trades} lệnh · ${formatSigned(day.totalR, 'R')}` : undefined}
              style={cellStyle(day?.totalR)}
              className={`flex aspect-square flex-col items-center justify-center rounded-xl bg-surface-2/60 text-[11px] transition-transform hover:scale-105 ${
                key === todayKey ? 'ring-1 ring-accent' : ''
              }`}
            >
              <span className="text-muted">{date.getDate()}</span>
              {day && <span className="font-semibold text-text">{formatSigned(day.totalR, '')}</span>}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
