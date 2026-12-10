import type { ExitType, Trade, TradeInput, TradeResult, TradeSide } from '../../../types/trade';
import { classifyExit } from '../../../utils/exitAnalysis';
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
  trend_small_tf: string;
  trend_small: string;
  trend_large_tf: string;
  trend_large: string;
  volatility_pattern: string;
  psychology: string;
  is_standard_setup: boolean;
  entry_factors: string[];
  probability: string;
  result: TradeResult;
  risk_reward: string;
  rr_achieved: string;
  mae_r: string;
  mfe_r: string;
  rules_followed: string[];
  is_news_trade: boolean;
  hit_2r: boolean;
  hit_3r: boolean;
  moved_entry_at_1_5r: boolean;
  exit_price: string;
  closed_at: string;
  exit_type: ExitType | '';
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

export function computeRFromPnl(pnlText: string, amountPerR: number | null | undefined): number | null {
  const pnl = parseDecimal(pnlText);
  if (pnl === null || !amountPerR || amountPerR <= 0) return null;
  return Math.round((pnl / amountPerR) * 100) / 100;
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
    trend_small_tf: trade?.trend_small_tf ?? '',
    trend_small: trade?.trend_small ?? '',
    trend_large_tf: trade?.trend_large_tf ?? '',
    trend_large: trade?.trend_large ?? '',
    volatility_pattern: trade?.volatility_pattern ?? '',
    psychology: trade?.psychology ?? '',
    is_standard_setup: trade?.is_standard_setup ?? false,
    entry_factors: trade?.entry_factors ?? [],
    probability: numberToText(trade?.probability ?? null),
    result: trade?.result ?? 'open',
    risk_reward: numberToText(trade?.risk_reward ?? null),
    rr_achieved: numberToText(trade?.rr_achieved ?? null),
    mae_r: numberToText(trade?.mae_r ?? null),
    mfe_r: numberToText(trade?.mfe_r ?? null),
    rules_followed: trade?.rules_followed ?? [],
    is_news_trade: trade?.is_news_trade ?? false,
    hit_2r: trade?.hit_2r ?? false,
    hit_3r: trade?.hit_3r ?? false,
    moved_entry_at_1_5r: trade?.moved_entry_at_1_5r ?? false,
    exit_price: numberToText(trade?.exit_price ?? null),
    closed_at: trade?.closed_at ? toDateTimeLocal(trade.closed_at) : '',
    exit_type: trade?.exit_type ?? '',
    pnl: numberToText(trade?.pnl ?? null),
    note: trade?.note ?? '',
  };
}

const emptyToNull = (text: string) => text.trim() || null;

export function toTradeInput(values: TradeFormValues, screenshotPath: string | null, rulesTotal: number): TradeInput {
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
    trend_small_tf: emptyToNull(values.trend_small_tf),
    trend_small: emptyToNull(values.trend_small),
    trend_large_tf: emptyToNull(values.trend_large_tf),
    trend_large: emptyToNull(values.trend_large),
    volatility_pattern: emptyToNull(values.volatility_pattern),
    psychology: emptyToNull(values.psychology),
    is_standard_setup: values.is_standard_setup,
    entry_factors: values.entry_factors,
    probability: probability === null ? null : Math.round(probability),
    result: values.result,
    risk_reward: parseDecimal(values.risk_reward),
    rr_achieved: parseDecimal(values.rr_achieved),
    mae_r: parseDecimal(values.mae_r),
    mfe_r: parseDecimal(values.mfe_r),
    rules_followed: values.rules_followed,
    rules_total: Math.max(rulesTotal, values.rules_followed.length),
    is_news_trade: values.is_news_trade,
    needs_review: false,
    external_ticket: null,
    hit_2r: values.hit_2r,
    hit_3r: values.hit_3r,
    moved_entry_at_1_5r: values.moved_entry_at_1_5r,
    exit_price: parseDecimal(values.exit_price),
    closed_at: values.closed_at ? new Date(values.closed_at).toISOString() : null,
    exit_type: values.exit_type || suggestExitType(values),
    pnl: parseDecimal(values.pnl),
    note: emptyToNull(values.note),
    screenshot_path: screenshotPath,
  };
}

export function toDuplicateFormValues(trade: Trade): TradeFormValues {
  return {
    ...toFormValues(trade, trade.account_id ?? ''),
    traded_at: toDateTimeLocal(new Date().toISOString()),
    entry: '',
    stop_loss: '',
    take_profit: '',
    result: 'open',
    rr_achieved: '',
    mae_r: '',
    mfe_r: '',
    hit_2r: false,
    hit_3r: false,
    moved_entry_at_1_5r: false,
    exit_price: '',
    closed_at: '',
    exit_type: '',
    pnl: '',
    note: '',
    rules_followed: [],
  };
}

export const AUTO_R_BY_RESULT: Partial<Record<TradeResult, string>> = { loss: '-1', breakeven: '0' };

export function suggestExitType(values: Pick<TradeFormValues, 'side' | 'entry' | 'stop_loss' | 'take_profit' | 'exit_price'>): ExitType | null {
  return classifyExit({
    side: values.side,
    entry: parseDecimal(values.entry),
    stopLoss: parseDecimal(values.stop_loss),
    takeProfit: parseDecimal(values.take_profit),
    exitPrice: parseDecimal(values.exit_price),
  });
}
