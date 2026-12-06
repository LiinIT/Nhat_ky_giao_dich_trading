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
  tradeNumber: number;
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
      label: new Date(trade.traded_at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }),
      tradeNumber: index + 1,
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

export interface DailyResult {
  date: string;
  totalR: number;
  pnl: number;
  trades: number;
  missingR: number;
}

export function localDateKey(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function dailyResults(trades: Trade[]): Map<string, DailyResult> {
  const days = new Map<string, DailyResult>();
  for (const trade of closedTradesOf(trades)) {
    const date = localDateKey(trade.traded_at);
    const day = days.get(date) ?? { date, totalR: 0, pnl: 0, trades: 0, missingR: 0 };
    day.totalR = round(day.totalR + rOf(trade));
    day.pnl = round(day.pnl + (trade.pnl ?? 0));
    day.trades += 1;
    day.missingR += trade.rr_achieved === null ? 1 : 0;
    days.set(date, day);
  }
  return days;
}

export interface HistogramBucket {
  label: string;
  from: number;
  count: number;
}

const HISTOGRAM_STEP = 0.5;
const HISTOGRAM_MIN = -2;
const HISTOGRAM_MAX = 5;

export function rDistribution(trades: Trade[]): HistogramBucket[] {
  const buckets: HistogramBucket[] = [];
  for (let from = HISTOGRAM_MIN; from < HISTOGRAM_MAX; from += HISTOGRAM_STEP) {
    buckets.push({ label: `${from}R`, from, count: 0 });
  }
  for (const trade of closedTradesOf(trades)) {
    const r = Math.min(Math.max(rOf(trade), HISTOGRAM_MIN), HISTOGRAM_MAX - HISTOGRAM_STEP);
    const index = Math.floor((r - HISTOGRAM_MIN) / HISTOGRAM_STEP);
    buckets[index].count += 1;
  }
  return buckets;
}

export interface ExcursionSummary {
  sampleSize: number;
  avgMaeWinners: number | null;
  avgMfeWinners: number | null;
  avgRWinners: number | null;
  avgMfeLosers: number | null;
}

function average(values: number[]): number | null {
  return values.length ? round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;
}

export function excursionSummary(trades: Trade[]): ExcursionSummary {
  const withData = closedTradesOf(trades).filter((trade) => trade.mae_r !== null || trade.mfe_r !== null);
  const winners = withData.filter((trade) => trade.result === 'win');
  const losers = withData.filter((trade) => trade.result === 'loss');
  return {
    sampleSize: withData.length,
    avgMaeWinners: average(winners.flatMap((trade) => (trade.mae_r === null ? [] : [trade.mae_r]))),
    avgMfeWinners: average(winners.flatMap((trade) => (trade.mfe_r === null ? [] : [trade.mfe_r]))),
    avgRWinners: average(winners.map(rOf)),
    avgMfeLosers: average(losers.flatMap((trade) => (trade.mfe_r === null ? [] : [trade.mfe_r]))),
  };
}

export function complianceKey(trade: Trade): string {
  if (!trade.rules_total) return '(Không có checklist)';
  return trade.rules_followed.length >= trade.rules_total ? 'Tuân thủ 100%' : 'Có vi phạm quy tắc';
}

const SESSIONS: { label: string; fromHourUtc: number; toHourUtc: number }[] = [
  { label: 'Phiên Á (0–7h UTC)', fromHourUtc: 0, toHourUtc: 7 },
  { label: 'Phiên Âu (7–12h UTC)', fromHourUtc: 7, toHourUtc: 12 },
  { label: 'Giao phiên Âu–Mỹ (12–16h UTC)', fromHourUtc: 12, toHourUtc: 16 },
  { label: 'Phiên Mỹ (16–21h UTC)', fromHourUtc: 16, toHourUtc: 21 },
  { label: 'Ngoài phiên (21–24h UTC)', fromHourUtc: 21, toHourUtc: 24 },
];

export function sessionOf(iso: string): string {
  const hour = new Date(iso).getUTCHours();
  return SESSIONS.find((session) => hour >= session.fromHourUtc && hour < session.toHourUtc)?.label ?? SESSIONS[0].label;
}

export function hourOf(iso: string): string {
  const hour = new Date(iso).getHours();
  return `${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`;
}

export function tradesInMonth(trades: Trade[], year: number, month: number): Trade[] {
  return trades.filter((trade) => {
    const date = new Date(trade.traded_at);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}

export interface DailyEquityPoint {
  date: string;
  label: string;
  dailyR: number;
  cumulativeR: number;
  drawdownR: number;
  trades: number;
}

export function buildDailyEquityCurve(trades: Trade[]): DailyEquityPoint[] {
  let cumulativeR = 0;
  let peakR = 0;
  return [...dailyResults(trades).values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => {
      cumulativeR = round(cumulativeR + day.totalR);
      peakR = Math.max(peakR, cumulativeR);
      const [, month, dayOfMonth] = day.date.split('-');
      return {
        date: day.date,
        label: `${dayOfMonth}/${month}`,
        dailyR: day.totalR,
        cumulativeR,
        drawdownR: round(cumulativeR - peakR),
        trades: day.trades,
      };
    });
}

export type DayTone = 'profit' | 'loss' | 'flat';

export interface DayDisplay {
  tone: DayTone;
  isRDetermined: boolean;
  isRPartial: boolean;
  intensity: number;
}

const MAX_DAY_INTENSITY_R = 3;
const UNDETERMINED_INTENSITY = 0.5;

function toneOf(value: number): DayTone {
  if (value > 0) return 'profit';
  return value < 0 ? 'loss' : 'flat';
}

export function dayDisplay(day: DailyResult): DayDisplay {
  const hasAnyR = day.missingR < day.trades;
  const isConflicting = day.pnl !== 0 && day.totalR !== 0 && Math.sign(day.pnl) !== Math.sign(day.totalR);
  const isRDetermined = hasAnyR && !isConflicting;
  const tone = isRDetermined && day.totalR !== 0 ? toneOf(day.totalR) : toneOf(day.pnl);
  return {
    tone,
    isRDetermined,
    isRPartial: isRDetermined && day.missingR > 0,
    intensity: isRDetermined ? Math.min(Math.abs(day.totalR) / MAX_DAY_INTENSITY_R, 1) : UNDETERMINED_INTENSITY,
  };
}
