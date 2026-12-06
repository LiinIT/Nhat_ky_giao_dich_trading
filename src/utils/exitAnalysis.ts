import type { ExitType, TradeSide } from '../types/trade';
import { i18n } from '../i18n';

const RISK_TOLERANCE_RATIO = 0.1;
const PRICE_TOLERANCE_RATIO = 0.0005;

export interface ExitInput {
  side: TradeSide;
  entry: number | null;
  stopLoss: number | null;
  takeProfit: number | null;
  exitPrice: number | null;
}

function toleranceFor({ entry, stopLoss }: ExitInput): number {
  const risk = entry !== null && stopLoss !== null ? Math.abs(entry - stopLoss) : 0;
  return risk > 0 ? risk * RISK_TOLERANCE_RATIO : Math.abs(entry ?? 0) * PRICE_TOLERANCE_RATIO;
}

export function classifyExit(input: ExitInput): ExitType | null {
  const { side, entry, stopLoss, takeProfit, exitPrice } = input;
  if (entry === null || exitPrice === null) return null;
  const direction = side === 'buy' ? 1 : -1;
  const tolerance = toleranceFor(input);
  const move = (exitPrice - entry) * direction;

  if (takeProfit !== null && move >= (takeProfit - entry) * direction - tolerance && (takeProfit - entry) * direction > 0) {
    return 'tp';
  }
  if (stopLoss !== null && Math.abs(exitPrice - stopLoss) <= tolerance) {
    const stopOffset = (stopLoss - entry) * direction;
    if (Math.abs(stopOffset) <= tolerance) return 'breakeven';
    return stopOffset > 0 ? 'trailing_stop' : 'sl';
  }
  if (Math.abs(exitPrice - entry) <= tolerance) return 'breakeven';
  return move > 0 ? 'early_profit' : 'early_cut';
}

export function isStopAtEntry(input: ExitInput): boolean {
  if (input.entry === null || input.stopLoss === null) return false;
  return Math.abs(input.stopLoss - input.entry) <= toleranceFor({ ...input, stopLoss: null });
}

export function holdingMinutes(openedAt: string, closedAt: string | null): number | null {
  if (!closedAt) return null;
  const minutes = Math.round((new Date(closedAt).getTime() - new Date(openedAt).getTime()) / 60_000);
  return minutes >= 0 ? minutes : null;
}

export function formatHolding(minutes: number | null): string {
  if (minutes === null) return '—';
  if (minutes < 60) return i18n.t('time.minutes', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h${String(minutes % 60).padStart(2, '0')}`;
  return i18n.t('time.daysHours', { days: Math.floor(hours / 24), hours: hours % 24 });
}
