import type { Candle } from '../types/course';

export type CandleStep = number | { c: number; h?: number; l?: number; o?: number };

const DEFAULT_WICK = 1.5;

export function buildCandles(start: number, steps: CandleStep[]): Candle[] {
  const candles: Candle[] = [];
  let previousClose = start;
  for (const step of steps) {
    const spec = typeof step === 'number' ? { c: step } : step;
    const open = spec.o ?? previousClose;
    const close = spec.c;
    candles.push({
      open,
      close,
      high: spec.h ?? Math.max(open, close) + DEFAULT_WICK,
      low: spec.l ?? Math.min(open, close) - DEFAULT_WICK,
    });
    previousClose = close;
  }
  return candles;
}

export function priceRange(candles: Candle[], extra: number[] = []): { min: number; max: number } {
  const values = [...candles.flatMap((candle) => [candle.high, candle.low]), ...extra];
  return { min: Math.min(...values), max: Math.max(...values) };
}
