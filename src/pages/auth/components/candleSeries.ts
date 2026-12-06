export interface Candle {
  open: number;
  close: number;
  high: number;
  low: number;
}

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) % 4_294_967_296;
    return state / 4_294_967_296;
  };
}

export function generateCandles(count: number, seed: number): Candle[] {
  const random = seededRandom(seed);
  const candles: Candle[] = [];
  let price = 50;
  for (let index = 0; index < count; index += 1) {
    const drift = Math.sin(index / 9) * 1.2 + (random() - 0.5) * 3.2;
    const open = price;
    const close = Math.min(Math.max(open + drift, 12), 88);
    const high = Math.max(open, close) + random() * 2.5;
    const low = Math.min(open, close) - random() * 2.5;
    candles.push({ open, close, high, low });
    price = close;
  }
  return candles;
}

export function movingAverage(candles: Candle[], period: number): number[] {
  return candles.map((_, index) => {
    const window = candles.slice(Math.max(0, index - period + 1), index + 1);
    return window.reduce((sum, candle) => sum + candle.close, 0) / window.length;
  });
}
