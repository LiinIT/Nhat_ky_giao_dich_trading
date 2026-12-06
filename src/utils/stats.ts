import type { Trade } from '../types/trade';

export interface TradeStats {
  totalTrades: number;
  closedTrades: number;
  wins: number;
  losses: number;
  breakevens: number;
  winRate: number;
  totalR: number;
  averageR: number;
  profitFactor: number | null;
  totalPnl: number;
  maxDrawdownR: number;
  currentDrawdownR: number;
  longestWinStreak: number;
  longestLossStreak: number;
  standardSetupRate: number;
}

export interface EquityPoint {
  label: string;
  cumulativeR: number;
  drawdownR: number;
}

export interface BreakdownRow {
  key: string;
  trades: number;
  winRate: number;
  totalR: number;
  averageR: number;
}

export function closedTradesOf(trades: Trade[]): Trade[] {
  return trades.filter((trade) => trade.result !== 'open');
}

export function sortByTradedAt(trades: Trade[]): Trade[] {
  return [...trades].sort((a, b) => a.traded_at.localeCompare(b.traded_at));
}

function rOf(trade: Trade): number {
  return trade.rr_achieved ?? 0;
}

function longestStreak(trades: Trade[], result: Trade['result']): number {
  let longest = 0;
  let current = 0;
  for (const trade of trades) {
    current = trade.result === result ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  return longest;
}

export function buildEquityCurve(trades: Trade[]): EquityPoint[] {
  let cumulativeR = 0;
  let peakR = 0;
  return sortByTradedAt(closedTradesOf(trades)).map((trade, index) => {
    cumulativeR += rOf(trade);
    peakR = Math.max(peakR, cumulativeR);
    return {
      label: `#${index + 1} ${new Date(trade.traded_at).toLocaleDateString('vi-VN')}`,
      cumulativeR: round(cumulativeR),
      drawdownR: round(cumulativeR - peakR),
    };
  });
}

export function computeStats(trades: Trade[]): TradeStats {
  const closed = sortByTradedAt(closedTradesOf(trades));
  const wins = closed.filter((trade) => trade.result === 'win').length;
  const losses = closed.filter((trade) => trade.result === 'loss').length;
  const grossProfitR = closed.reduce((sum, trade) => sum + Math.max(rOf(trade), 0), 0);
  const grossLossR = closed.reduce((sum, trade) => sum + Math.abs(Math.min(rOf(trade), 0)), 0);
  const totalR = grossProfitR - grossLossR;
  const curve = buildEquityCurve(closed);
  const decisive = wins + losses;

  return {
    totalTrades: trades.length,
    closedTrades: closed.length,
    wins,
    losses,
    breakevens: closed.length - decisive,
    winRate: decisive ? (wins / decisive) * 100 : 0,
    totalR: round(totalR),
    averageR: closed.length ? round(totalR / closed.length) : 0,
    profitFactor: grossLossR ? round(grossProfitR / grossLossR) : null,
    totalPnl: round(closed.reduce((sum, trade) => sum + (trade.pnl ?? 0), 0)),
    maxDrawdownR: curve.reduce((min, point) => Math.min(min, point.drawdownR), 0),
    currentDrawdownR: curve.at(-1)?.drawdownR ?? 0,
    longestWinStreak: longestStreak(closed, 'win'),
    longestLossStreak: longestStreak(closed, 'loss'),
    standardSetupRate: closed.length
      ? (closed.filter((trade) => trade.is_standard_setup).length / closed.length) * 100
      : 0,
  };
}

export function breakdownBy(trades: Trade[], keyOf: (trade: Trade) => string[]): BreakdownRow[] {
  const groups = new Map<string, Trade[]>();
  for (const trade of closedTradesOf(trades)) {
    for (const key of keyOf(trade)) {
      const group = groups.get(key) ?? [];
      group.push(trade);
      groups.set(key, group);
    }
  }
  return [...groups.entries()]
    .map(([key, group]) => {
      const stats = computeStats(group);
      return {
        key,
        trades: group.length,
        winRate: stats.winRate,
        totalR: stats.totalR,
        averageR: stats.averageR,
      };
    })
    .sort((a, b) => b.totalR - a.totalR);
}

export function monthlyR(trades: Trade[]): { month: string; totalR: number }[] {
  const months = new Map<string, number>();
  for (const trade of sortByTradedAt(closedTradesOf(trades))) {
    const date = new Date(trade.traded_at);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    months.set(month, (months.get(month) ?? 0) + rOf(trade));
  }
  return [...months.entries()].map(([month, totalR]) => ({ month, totalR: round(totalR) }));
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
