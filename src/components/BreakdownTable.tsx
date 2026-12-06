import type { BreakdownRow } from '../utils/stats';
import { formatPercent, formatSigned, valueTone } from '../utils/format';
import { EmptyState } from './StateViews';

interface BreakdownTableProps {
  rows: BreakdownRow[];
  keyLabel: string;
  limit?: number;
}

export function BreakdownTable({ rows, keyLabel, limit }: BreakdownTableProps) {
  const visibleRows = limit ? rows.slice(0, limit) : rows;
  if (!visibleRows.length) return <EmptyState message="Chưa có dữ liệu" />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-muted">
          <tr className="border-b border-border">
            <th className="py-2 pr-3 font-medium">{keyLabel}</th>
            <th className="py-2 pr-3 text-right font-medium">Số lệnh</th>
            <th className="py-2 pr-3 text-right font-medium">Win rate</th>
            <th className="py-2 pr-3 text-right font-medium">Tổng R</th>
            <th className="py-2 text-right font-medium">TB R</th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row) => (
            <tr key={row.key} className="border-b border-border/50 last:border-0">
              <td className="py-2 pr-3">{row.key}</td>
              <td className="py-2 pr-3 text-right">{row.trades}</td>
              <td className="py-2 pr-3 text-right">{formatPercent(row.winRate)}</td>
              <td className={`py-2 pr-3 text-right font-medium ${valueTone(row.totalR)}`}>{formatSigned(row.totalR, 'R')}</td>
              <td className={`py-2 text-right ${valueTone(row.averageR)}`}>{formatSigned(row.averageR, 'R')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
