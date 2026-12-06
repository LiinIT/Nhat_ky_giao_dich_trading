import type { Trade, TradeInput } from '../types/trade';

export const DUPLICATE_TIME_TOLERANCE_MS = 2 * 60_000;
const PRICE_RELATIVE_TOLERANCE = 1e-6;

type Comparable = Pick<TradeInput, 'account_id' | 'asset' | 'side' | 'traded_at' | 'entry' | 'external_ticket'>;

function samePrice(a: number | null, b: number | null): boolean {
  if (a === null || b === null) return a === b;
  return Math.abs(a - b) <= Math.max(Math.abs(a), Math.abs(b)) * PRICE_RELATIVE_TOLERANCE;
}

export function isSameTrade(a: Comparable, b: Comparable): boolean {
  if ((a.account_id ?? null) !== (b.account_id ?? null)) return false;
  if (a.external_ticket && b.external_ticket) return a.external_ticket === b.external_ticket;
  return (
    a.asset.trim().toUpperCase() === b.asset.trim().toUpperCase() &&
    a.side === b.side &&
    Math.abs(new Date(a.traded_at).getTime() - new Date(b.traded_at).getTime()) <= DUPLICATE_TIME_TOLERANCE_MS &&
    samePrice(a.entry, b.entry)
  );
}

export interface ImportSplit {
  fresh: TradeInput[];
  duplicateOfExisting: number;
  duplicateInFile: number;
}

export function splitNewTrades(incoming: TradeInput[], existing: Comparable[]): ImportSplit {
  const fresh: TradeInput[] = [];
  let duplicateOfExisting = 0;
  let duplicateInFile = 0;
  for (const trade of incoming) {
    if (existing.some((other) => isSameTrade(trade, other))) duplicateOfExisting += 1;
    else if (fresh.some((other) => isSameTrade(trade, other))) duplicateInFile += 1;
    else fresh.push(trade);
  }
  return { fresh, duplicateOfExisting, duplicateInFile };
}

const FILLED_FIELDS: (keyof Trade)[] = [
  'timeframe', 'trend_small', 'trend_large', 'volatility_pattern', 'psychology', 'probability',
  'risk_reward', 'rr_achieved', 'mae_r', 'mfe_r', 'note', 'screenshot_path', 'stop_loss', 'take_profit', 'pnl', 'exit_price', 'exit_type',
];

function completeness(trade: Trade): number {
  const filled = FILLED_FIELDS.filter((field) => trade[field] !== null && trade[field] !== '').length;
  return (trade.needs_review ? 0 : 100) + filled + trade.entry_factors.length + trade.rules_followed.length;
}

export interface DuplicateGroup {
  keep: Trade;
  remove: Trade[];
}

export function findDuplicateGroups(trades: Trade[]): DuplicateGroup[] {
  const assigned = new Set<string>();
  const groups: DuplicateGroup[] = [];
  for (const trade of trades) {
    if (assigned.has(trade.id)) continue;
    const members = trades.filter((other) => !assigned.has(other.id) && isSameTrade(trade, other));
    if (members.length < 2) continue;
    members.forEach((member) => assigned.add(member.id));
    const [keep, ...remove] = [...members].sort(
      (a, b) => completeness(b) - completeness(a) || a.created_at.localeCompare(b.created_at),
    );
    groups.push({ keep, remove });
  }
  return groups;
}
