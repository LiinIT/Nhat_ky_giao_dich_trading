import { describe, expect, it } from 'vitest';
import type { Diagram } from '../types/course';
import { formatPrice, formatR, toGoldScale } from './diagramScale';

const candle = (open: number, close: number) => ({ open, close, high: Math.max(open, close) + 1, low: Math.min(open, close) - 1 });

describe('toGoldScale', () => {
  it('maps schematic prices into the 5000–7000 gold range', () => {
    const diagram: Diagram = {
      candles: [candle(100, 110)],
      annotations: [
        { kind: 'line', price: 100, label: '', tone: 'accent' },
        { kind: 'zone', from: 0, top: 112, bottom: 99, label: '', tone: 'bull' },
        { kind: 'divider', at: 0, label: 'A' },
      ],
    };
    const scaled = toGoldScale(diagram);
    expect(scaled.candles[0]).toMatchObject({ open: 6400, close: 6600, high: 6620, low: 6380 });
    expect(scaled.annotations[0]).toMatchObject({ price: 6400 });
    expect(scaled.annotations[1]).toMatchObject({ top: 6640, bottom: 6380 });
    expect(scaled.annotations[2]).toEqual(diagram.annotations[2]);
  });

  it('leaves real gold prices and R curves alone', () => {
    const gold: Diagram = { candles: [candle(5100, 5110)], annotations: [] };
    const equity: Diagram = { unit: 'R', candles: [candle(0, 2)], annotations: [] };
    expect(toGoldScale(gold)).toBe(gold);
    expect(toGoldScale(equity)).toBe(equity);
  });
});

describe('price formatting', () => {
  it('wraps prices in brackets and signs R values', () => {
    expect(formatPrice(5120.4)).toBe('[5120]');
    expect(formatR(2)).toBe('+2R');
    expect(formatR(-1)).toBe('-1R');
  });
});
