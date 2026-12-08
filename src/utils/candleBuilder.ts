import type { Candle } from '../types/course';

export type CandleStep = number | { c: number; h?: number; l?: number; o?: number; v?: number };

const DEFAULT_WICK = 1.5;

export function buildCandles(start: number, steps: CandleStep[], wick = DEFAULT_WICK): Candle[] {
  const candles: Candle[] = [];
  let previousClose = start;
  for (const step of steps) {
    const spec = typeof step === 'number' ? { c: step } : step;
    const open = spec.o ?? previousClose;
    const close = spec.c;
    candles.push({
      open,
      close,
      high: spec.h ?? Math.max(open, close) + wick,
      low: spec.l ?? Math.min(open, close) - wick,
      ...(spec.v !== undefined && { volume: spec.v }),
    });
    previousClose = close;
  }
  return candles;
}

export function priceRange(candles: Candle[], extra: number[] = []): { min: number; max: number } {
  const values = [...candles.flatMap((candle) => [candle.high, candle.low]), ...extra];
  return { min: Math.min(...values), max: Math.max(...values) };
}

/** Trung bình động đơn giản của volume; các nến đầu dùng số nến hiện có. */
export function volumeAverage(volumes: number[], period: number): number[] {
  return volumes.map((_, index) => {
    const window = volumes.slice(Math.max(0, index - period + 1), index + 1);
    return window.reduce((sum, value) => sum + value, 0) / window.length;
  });
}
