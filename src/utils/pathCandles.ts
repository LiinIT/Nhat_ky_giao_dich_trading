import type { Candle } from '../types/course';

export interface PathLeg {
  to: number;
  bars: number;
  name?: string;
  high?: number;
  low?: number;
  open?: number;
  band?: [number, number];
  /** Volume trung bình của các nến trong nhịp (1 = bình thường). */
  volume?: number;
  /** Volume riêng cho nến cuối nhịp (vd. nến climax). */
  endVolume?: number;
}

export interface PathSpec {
  start: number;
  legs: PathLeg[];
  noise?: number;
  seed?: number;
}

export interface PathChart {
  candles: Candle[];
  at: Record<string, number>;
  index: (name: string) => number;
}

const DEFAULT_NOISE = 0.85;
const DEFAULT_SEED = 7;
const END_WICK_RATIO = 0.25;
const INNER_WICK_RATIO = 0.6;
const DEFAULT_VOLUME = 1;
const VOLUME_JITTER = 0.35;
const VOLUME_SEED_SALT = 0x9e3779b9;

export function leg(to: number, bars: number, options: Omit<PathLeg, 'to' | 'bars'> = {}): PathLeg {
  return { to, bars, ...options };
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 1000) / 1000;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function innerCandle(open: number, base: number, bounds: [number, number], noise: number, random: () => number): Candle {
  const [min, max] = bounds;
  const close = clamp(base + (random() * 2 - 1) * noise, min, max);
  const top = Math.max(open, close);
  const bottom = Math.min(open, close);
  return {
    open,
    close,
    high: clamp(top + random() * noise * INNER_WICK_RATIO, top, Math.max(max, top)),
    low: clamp(bottom - random() * noise * INNER_WICK_RATIO, Math.min(min, bottom), bottom),
  };
}

function endCandle(open: number, item: PathLeg, noise: number): Candle {
  const top = Math.max(open, item.to);
  const bottom = Math.min(open, item.to);
  return {
    open,
    close: item.to,
    high: Math.max(item.high ?? top + noise * END_WICK_RATIO, top),
    low: Math.min(item.low ?? bottom - noise * END_WICK_RATIO, bottom),
  };
}

/** Sinh nến minh hoạ theo từng nhịp giá; mỗi nhịp kết thúc đúng giá `to`, đỉnh/đáy swing chỉ nằm ở cuối nhịp. */
export function buildPath({ start, legs, noise = DEFAULT_NOISE, seed = DEFAULT_SEED }: PathSpec): PathChart {
  const random = seededRandom(seed);
  const candles: Candle[] = [];
  const at: Record<string, number> = {};
  let previousClose = start;

  for (const item of legs) {
    const from = previousClose;
    const bounds: [number, number] = item.band ?? [Math.min(from, item.to), Math.max(from, item.to)];
    for (let bar = 1; bar <= item.bars; bar += 1) {
      const open = bar === 1 && item.open !== undefined ? item.open : previousClose;
      const base = from + ((item.to - from) * bar) / item.bars;
      const candle = bar === item.bars ? endCandle(open, item, noise) : innerCandle(open, base, bounds, noise, random);
      candles.push({ open: round(candle.open), close: round(candle.close), high: round(candle.high), low: round(candle.low) });
      previousClose = candle.close;
    }
    if (item.name) at[item.name] = candles.length - 1;
  }
  const index = (name: string) => {
    const value = at[name];
    if (value === undefined) throw new Error(`[pathCandles] unknown leg name "${name}"`);
    return value;
  };
  if (legs.some((item) => item.volume !== undefined || item.endVolume !== undefined)) attachVolume(candles, legs, seed);
  return { candles, at, index };
}

/** Dùng chuỗi ngẫu nhiên riêng để thêm volume không làm đổi hình dạng nến của biểu đồ cũ. */
function attachVolume(candles: Candle[], legs: PathLeg[], seed: number) {
  const random = seededRandom(seed ^ VOLUME_SEED_SALT);
  let cursor = 0;
  for (const item of legs) {
    const base = item.volume ?? DEFAULT_VOLUME;
    for (let bar = 1; bar <= item.bars; bar += 1) {
      const jittered = base * (1 + (random() * 2 - 1) * VOLUME_JITTER);
      candles[cursor].volume = round(bar === item.bars && item.endVolume !== undefined ? item.endVolume : jittered);
      cursor += 1;
    }
  }
}
