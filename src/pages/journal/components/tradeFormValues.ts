import type { Trade, TradeInput, TradeResult, TradeSide } from '../../../types/trade';
import { toDateTimeLocal } from '../../../utils/format';
import { parseDecimal } from '../../../utils/number';

export interface TradeFormValues {
  account_id: string;
  asset: string;
  traded_at: string;
  side: TradeSide;
  timeframe: string;
  entry: string;
  stop_loss: string;
  take_profit: string;
  trend_m15: string;
  trend: string;
  volatility_pattern: string;
  psychology: string;
  is_standard_setup: boolean;
  entry_factors: string[];
  probability: string;
  result: TradeResult;
  risk_reward: string;
  rr_achieved: string;
  hit_2r: boolean;
  hit_3r: boolean;
  moved_entry_at_1_5r: boolean;
  pnl: string;
  note: string;
}

const numberToText = (value: number | null) => (value === null ? '' : String(value));

export function isValidDecimal(text: string): boolean {
  return !text.trim() || parseDecimal(text) !== null;
}

export function computeRiskReward(entryText: string, stopText: string, targetText: string): number | null {
  const entry = parseDecimal(entryText);
  const stop = parseDecimal(stopText);
  const target = parseDecimal(targetText);
  if (entry === null || stop === null || target === null || entry === stop) return null;
  return Math.round((Math.abs(target - entry) / Math.abs(entry - stop)) * 100) / 100;
}

export function toFormValues(trade: Trade | null, defaultAccountId: string): TradeFormValues {
  return {
    account_id: trade?.account_id ?? defaultAccountId,
    asset: trade?.asset ?? '',
    traded_at: toDateTimeLocal(trade?.traded_at ?? new Date().toISOString()),
    side: trade?.side ?? 'buy',
    timeframe: trade?.timeframe ?? '',
    entry: numberToText(trade?.entry ?? null),
    stop_loss: numberToText(trade?.stop_loss ?? null),
    take_profit: numberToText(trade?.take_profit ?? null),
    trend_m15: trade?.trend_m15 ?? '',
    trend: trade?.trend ?? '',
    volatility_pattern: trade?.volatility_pattern ?? '',
    psychology: trade?.psychology ?? '',
    is_standard_setup: trade?.is_standard_setup ?? false,
    entry_factors: trade?.entry_factors ?? [],
    probability: numberToText(trade?.probability ?? null),
    result: trade?.result ?? 'open',
    risk_reward: numberToText(trade?.risk_reward ?? null),
    rr_achieved: numberToText(trade?.rr_achieved ?? null),
    hit_2r: trade?.hit_2r ?? false,
    hit_3r: trade?.hit_3r ?? false,
    moved_entry_at_1_5r: trade?.moved_entry_at_1_5r ?? false,
    pnl: numberToText(trade?.pnl ?? null),
    note: trade?.note ?? '',
  };
}

const emptyToNull = (text: string) => text.trim() || null;

export function toTradeInput(values: TradeFormValues, screenshotPath: string | null): TradeInput {
  const probability = parseDecimal(values.probability);
  return {
    account_id: values.account_id || null,
    asset: values.asset.trim().toUpperCase(),
    traded_at: new Date(values.traded_at).toISOString(),
    side: values.side,
    timeframe: emptyToNull(values.timeframe),
    entry: parseDecimal(values.entry),
    stop_loss: parseDecimal(values.stop_loss),
    take_profit: parseDecimal(values.take_profit),
    trend_m15: emptyToNull(values.trend_m15),
    trend: emptyToNull(values.trend),
    volatility_pattern: emptyToNull(values.volatility_pattern),
    psychology: emptyToNull(values.psychology),
    is_standard_setup: values.is_standard_setup,
    entry_factors: values.entry_factors,
    probability: probability === null ? null : Math.round(probability),
    result: values.result,
    risk_reward: parseDecimal(values.risk_reward),
    rr_achieved: parseDecimal(values.rr_achieved),
    hit_2r: values.hit_2r,
    hit_3r: values.hit_3r,
    moved_entry_at_1_5r: values.moved_entry_at_1_5r,
    pnl: parseDecimal(values.pnl),
    note: emptyToNull(values.note),
    screenshot_path: screenshotPath,
  };
}
