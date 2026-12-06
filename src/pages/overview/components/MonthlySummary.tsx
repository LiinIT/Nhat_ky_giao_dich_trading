import { useTranslation } from 'react-i18next';
import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, TrendingDown, TrendingUp } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { computeStats, tradesInMonth } from '../../../utils/stats';
import { formatNumber, formatPercent, formatSigned, formatSignedMoney, valueTone } from '../../../utils/format';
import { Card } from '../../../components/Card';
import { PnlCalendar } from './PnlCalendar';
import { DayTradesModal } from './DayTradesModal';
import { AnimatePresence } from 'framer-motion';
import { useAccountFilter } from '../../../hooks/accountFilter';
import { useAccounts } from '../../../hooks/useAccounts';

interface MetricProps {
  label: string;
  value: string;
  tone?: string;
  delta?: number | null;
  deltaSuffix?: string;
}

function Metric({ label, value, tone = 'text-text', delta, deltaSuffix = '' }: MetricProps) {
  const { t } = useTranslation();
  const hasDelta = delta !== undefined && delta !== null && delta !== 0;
  const DeltaIcon = (delta ?? 0) > 0 ? TrendingUp : TrendingDown;
  return (
    <div className="min-w-0 rounded-2xl bg-surface-2/60 p-3">
      <p className="truncate text-[11px] text-muted">{label}</p>
      <p className={`mt-0.5 truncate text-base font-semibold tabular-nums @2xl:text-lg ${tone}`} title={value}>{value}</p>
      {hasDelta && (
        <p className={`flex min-w-0 items-center gap-1 truncate text-[10px] ${valueTone(delta)}`}>
          <DeltaIcon className="h-3 w-3" /> {formatSigned(Math.round((delta ?? 0) * 100) / 100, deltaSuffix)} {t('overview.vsLastMonth')}
        </p>
      )}
    </div>
  );
}

export function MonthlySummary({ trades, className = '' }: { trades: Trade[]; className?: string }) {
  const { t } = useTranslation();
  const { selectedAccountId } = useAccountFilter();
  const { data: accounts = [] } = useAccounts();
  const currency = accounts.find((account) => account.id === selectedAccountId)?.currency ?? 'USD';
  const [cursor, setCursor] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const current = useMemo(() => computeStats(tradesInMonth(trades, year, month)), [trades, year, month]);
  const previous = useMemo(() => {
    const previousMonth = new Date(year, month - 1, 1);
    return computeStats(tradesInMonth(trades, previousMonth.getFullYear(), previousMonth.getMonth()));
  }, [trades, year, month]);
  const hasPrevious = previous.closedTrades > 0;
  const shiftMonth = (delta: number) => setCursor(new Date(year, month + delta, 1));

  return (
    <Card
      className={className}
      title={t('overview.monthlyTitle')}
      actions={
        <div className="flex items-center gap-1">
          <button className="btn-ghost h-8 w-8 p-0" onClick={() => shiftMonth(-1)} aria-label={t('overview.previousMonth')}><ChevronLeft className="h-4 w-4" /></button>
          <span className="w-28 text-center text-sm font-medium">{t('overview.monthLabel', { month: month + 1, year })}</span>
          <button className="btn-ghost h-8 w-8 p-0" onClick={() => shiftMonth(1)} aria-label={t('overview.nextMonth')}><ChevronRight className="h-4 w-4" /></button>
        </div>
      }
    >
      <div className="@container">
      <div className="mb-4 grid grid-cols-2 gap-2 @md:grid-cols-3 @4xl:grid-cols-6">
        <Metric label={t('metrics.trades')} value={String(current.totalTrades)} delta={hasPrevious ? current.totalTrades - previous.totalTrades : null} />
        <Metric label="Win rate" value={formatPercent(current.winRate)} delta={hasPrevious ? current.winRate - previous.winRate : null} deltaSuffix="%" />
        <Metric label={t('metrics.totalR')} value={formatSigned(current.totalR, 'R')} tone={valueTone(current.totalR)} delta={hasPrevious ? current.totalR - previous.totalR : null} deltaSuffix="R" />
        <Metric label="PnL" value={formatSignedMoney(current.totalPnl, currency)} tone={valueTone(current.totalPnl)} />
        <Metric label="Profit factor" value={current.profitFactor === null ? '—' : formatNumber(current.profitFactor)} />
        <Metric label="Max DD" value={formatSigned(current.maxDrawdownR, 'R')} tone={current.maxDrawdownR < 0 ? 'text-loss' : 'text-muted'} />
      </div>
      </div>
      <PnlCalendar trades={trades} year={year} month={month} currency={currency} onSelectDay={setSelectedDay} />
      <p className="mt-2 text-[10px] text-muted">{t('overview.calendarLegend')}</p>
      <AnimatePresence>
        {selectedDay && (
          <DayTradesModal key={selectedDay} dateKey={selectedDay} trades={trades} currency={currency} onClose={() => setSelectedDay(null)} />
        )}
      </AnimatePresence>
    </Card>
  );
}
