import type { Trade } from '../../../types/trade';
import type { TradeFilterValues } from './TradeFilters';

function localDateKey(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function filterTrades(trades: Trade[], filters: TradeFilterValues): Trade[] {
  const search = filters.search.trim().toLowerCase();
  return trades.filter((trade) => {
    if (filters.result && trade.result !== filters.result) return false;
    if (filters.side && trade.side !== filters.side) return false;
    const day = localDateKey(trade.traded_at);
    if (filters.fromDate && day < filters.fromDate) return false;
    if (filters.toDate && day > filters.toDate) return false;
    if (!search) return true;
    return [trade.asset, trade.note, trade.psychology, trade.volatility_pattern, ...trade.entry_factors]
      .some((field) => field?.toLowerCase().includes(search));
  });
}
