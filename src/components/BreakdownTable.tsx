import { displayValue } from '../i18n/valueLabels';
import { useTranslation } from 'react-i18next';
import type { BreakdownRow } from '../utils/stats';
import { formatPercent, valueTone } from '../utils/format';
import { formatValue, pickValue, type DisplayUnit } from '../utils/displayUnit';
import { EmptyState } from './StateViews';

interface BreakdownTableProps {
  rows: BreakdownRow[];
  keyLabel: string;
  limit?: number;
  unit?: DisplayUnit;
  currency?: string;
  capital?: number;
}

export function BreakdownTable({ rows, keyLabel, limit, unit = 'R', currency = 'USD', capital = 0 }: BreakdownTableProps) {
  const { t } = useTranslation();
  const isR = unit === 'R';
  const sorted = isR ? rows : [...rows].sort((a, b) => b.totalPnl - a.totalPnl);
  const visibleRows = limit ? sorted.slice(0, limit) : sorted;
  const totalOf = (row: BreakdownRow) => pickValue(row.totalR, row.totalPnl, unit, capital);
  const averageOf = (row: BreakdownRow) => pickValue(row.averageR, row.averagePnl, unit, capital);
  if (!visibleRows.length) return <EmptyState message={t('state.noData')} />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted">
          <tr className="border-b border-border">
            <th className="py-2 pr-3 font-medium">{keyLabel}</th>
            <th className="py-2 pr-3 text-right font-medium">{t('breakdown.trades')}</th>
            <th className="py-2 pr-3 text-right font-medium">Win rate</th>
            <th className="py-2 pr-3 text-right font-medium">{isR ? t('breakdown.totalR') : t(unit === 'percent' ? 'breakdown.totalPnlPercent' : 'breakdown.totalPnl')}</th>
            <th className="py-2 text-right font-medium">{isR ? t('breakdown.avgR') : t('breakdown.avgPerTrade')}</th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row) => (
            <tr key={row.key} className="border-b border-border/50 last:border-0">
              <td className="py-2 pr-3">{displayValue(row.key)}</td>
              <td className="py-2 pr-3 text-right">{row.trades}</td>
              <td className="py-2 pr-3 text-right">{formatPercent(row.winRate)}</td>
              <td className={`whitespace-nowrap py-2 pr-3 text-right font-medium ${valueTone(totalOf(row))}`}>{formatValue(totalOf(row), unit, currency)}</td>
              <td className={`whitespace-nowrap py-2 text-right ${valueTone(averageOf(row))}`}>{formatValue(averageOf(row), unit, currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
