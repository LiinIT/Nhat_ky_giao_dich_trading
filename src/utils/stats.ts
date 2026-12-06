import type { Trade } from '../types/trade';
import { currentIntlLocale } from '../i18n';
import { i18n } from '../i18n';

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
  averagePnl: number;
  profitFactorPnl: number | null;
  maxDrawdownR: number;
  currentDrawdownR: number;
  maxDrawdownPnl: number;
  currentDrawdownPnl: number;
  longestWinStreak: number;
  longestLossStreak: number;
  standardSetupRate: number;
}

export interface EquityPoint {
  label: string;
  tradeNumber: number;
  cumulativeR: number;
  drawdownR: number;
  cumulativePnl: number;
  drawdownPnl: number;
}

export interface BreakdownRow {
  key: string;
  trades: number;
  winRate: number;
  totalR: number;
  averageR: number;
  totalPnl: number;
  averagePnl: number;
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

function pnlOf(trade: Trade): number {
  return trade.pnl ?? 0;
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
  let cumulativePnl = 0;
  let peakPnl = 0;
  return sortByTradedAt(closedTradesOf(trades)).map((trade, index) => {
    cumulativeR += rOf(trade);
    peakR = Math.max(peakR, cumulativeR);
    cumulativePnl += pnlOf(trade);
    peakPnl = Math.max(peakPnl, cumulativePnl);
    return {
      label: new Date(trade.traded_at).toLocaleDateString(currentIntlLocale(), { day: '2-digit', month: '2-digit' }),
      tradeNumber: index + 1,
      cumulativeR: round(cumulativeR),
      drawdownR: round(cumulativeR - peakR),
      cumulativePnl: round(cumulativePnl),
      drawdownPnl: round(cumulativePnl - peakPnl),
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
  const grossProfitPnl = closed.reduce((sum, trade) => sum + Math.max(pnlOf(trade), 0), 0);
  const grossLossPnl = closed.reduce((sum, trade) => sum + Math.abs(Math.min(pnlOf(trade), 0)), 0);
  const totalPnl = grossProfitPnl - grossLossPnl;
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
    totalPnl: round(totalPnl),
    averagePnl: closed.length ? round(totalPnl / closed.length) : 0,
    profitFactorPnl: grossLossPnl ? round(grossProfitPnl / grossLossPnl) : null,
    maxDrawdownR: curve.reduce((min, point) => Math.min(min, point.drawdownR), 0),
    currentDrawdownR: curve.at(-1)?.drawdownR ?? 0,
    maxDrawdownPnl: curve.reduce((min, point) => Math.min(min, point.drawdownPnl), 0),
    currentDrawdownPnl: curve.at(-1)?.drawdownPnl ?? 0,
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
        totalPnl: stats.totalPnl,
        averagePnl: stats.averagePnl,
      };
    })
    .sort((a, b) => b.totalR - a.totalR);
}

export interface MonthlyTotal {
  month: string;
  totalR: number;
  totalPnl: number;
}

export function monthlyR(trades: Trade[]): MonthlyTotal[] {
  const months = new Map<string, MonthlyTotal>();
  for (const trade of sortByTradedAt(closedTradesOf(trades))) {
    const date = new Date(trade.traded_at);
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const total = months.get(month) ?? { month, totalR: 0, totalPnl: 0 };
    total.totalR = round(total.totalR + rOf(trade));
    total.totalPnl = round(total.totalPnl + pnlOf(trade));
    months.set(month, total);
  }
  return [...months.values()];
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
  if (!trade.rules_total) return i18n.t('analysis.noChecklist');
  return trade.rules_followed.length >= trade.rules_total ? i18n.t('analysis.n100Compliant') : i18n.t('analysis.rulesBroken');
}

const SESSIONS: { label: string; fromHourUtc: number; toHourUtc: number }[] = [
  { label: i18n.t('analysis.asianSession07h'), fromHourUtc: 0, toHourUtc: 7 },
  { label: i18n.t('analysis.londonSession712h'), fromHourUtc: 7, toHourUtc: 12 },
  { label: i18n.t('analysis.londonNewYorkOverlap'), fromHourUtc: 12, toHourUtc: 16 },
  { label: i18n.t('analysis.newYorkSession16'), fromHourUtc: 16, toHourUtc: 21 },
  { label: i18n.t('analysis.offSession2124h'), fromHourUtc: 21, toHourUtc: 24 },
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
  dailyPnl: number;
  cumulativePnl: number;
  drawdownPnl: number;
  trades: number;
}

export function buildDailyEquityCurve(trades: Trade[]): DailyEquityPoint[] {
  let cumulativeR = 0;
  let peakR = 0;
  let cumulativePnl = 0;
  let peakPnl = 0;
  return [...dailyResults(trades).values()]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => {
      cumulativeR = round(cumulativeR + day.totalR);
      peakR = Math.max(peakR, cumulativeR);
      cumulativePnl = round(cumulativePnl + day.pnl);
      peakPnl = Math.max(peakPnl, cumulativePnl);
      const [, month, dayOfMonth] = day.date.split('-');
      return {
        date: day.date,
        label: `${dayOfMonth}/${month}`,
        dailyR: day.totalR,
        cumulativeR,
        drawdownR: round(cumulativeR - peakR),
        dailyPnl: day.pnl,
        cumulativePnl,
        drawdownPnl: round(cumulativePnl - peakPnl),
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
