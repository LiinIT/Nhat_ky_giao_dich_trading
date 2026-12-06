import type { Trade } from '../../../types/trade';
import type { TradeColumn } from './tradeColumns';

const ALIGN_CLASS = { right: 'text-right', center: 'text-center' } as const;

interface TradeTableProps {
  rows: { trade: Trade; index: number }[];
  columns: TradeColumn[];
  onSelect: (trade: Trade) => void;
}

export function TradeTable({ rows, columns, onSelect }: TradeTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-surface-2 text-xs text-muted">
          <tr>
            <th className="px-3 py-2 text-left font-medium">STT</th>
            {columns.map((column) => (
              <th key={column.id} className={`whitespace-nowrap px-3 py-2 text-left font-medium ${column.align ? ALIGN_CLASS[column.align] : ''}`}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ trade, index }) => (
            <tr
              key={trade.id}
              tabIndex={0}
              onClick={() => onSelect(trade)}
              onKeyDown={(event) => event.key === 'Enter' && onSelect(trade)}
              className="cursor-pointer border-t border-border/60 transition hover:bg-surface-2 focus:bg-surface-2 focus:outline-none"
            >
              <td className="px-3 py-2 text-muted">{index}</td>
              {columns.map((column) => (
                <td key={column.id} className={`whitespace-nowrap px-3 py-2 ${column.align ? ALIGN_CLASS[column.align] : ''}`}>
                  {column.render(trade)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
