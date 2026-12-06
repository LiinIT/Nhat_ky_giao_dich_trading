import { describe, expect, it } from 'vitest';
import type { NewsItem } from '../types/news';
import { currencyStrength, featuredReleaseMarkets, newsSentimentBySubject } from './marketPulse';

const now = Date.parse('2026-12-09T12:00:00Z');
function item(overrides: Partial<NewsItem>): NewsItem {
  return {
    id: Math.random().toString(36), source: 'X', kind: 'event', title: 'CPI m/m', url: null, summary: null,
    published_at: '2026-12-08T13:30:00Z', currency: 'USD', impact: 'High', auto_bias: 'neutral', fetched_at: '',
    ai_bias: null, ai_summary: null, ai_assets: null, data: {}, ...overrides,
  };
}

describe('currencyStrength', () => {
  it('weights confirmed actual releases above expectations and ignores AI', () => {
    const rows = currencyStrength(
      [
        item({ currency: 'USD', data: { forecast: '0.2%', previous: '0.1%', actual: '0.4%' } }),
        item({ currency: 'EUR', data: { forecast: '0.1%', previous: '0.3%' }, ai_bias: 'bullish' }),
        item({ currency: 'JPY', impact: 'Low', data: { forecast: '1', previous: '0', actual: '2' } }),
      ],
      Date.parse('2026-12-07T00:00:00Z'),
      Date.parse('2026-12-14T00:00:00Z'),
    );
    expect(rows.map((row) => [row.currency, row.score])).toEqual([['USD', 4], ['EUR', -2]]);
    expect(rows[0].confirmed).toBe(1);
  });
});

describe('newsSentimentBySubject', () => {
  it('counts up/down headlines per subject in the last 24h', () => {
    const rows = newsSentimentBySubject(
      [
        item({ kind: 'article', published_at: '2026-12-09T10:00:00Z', auto_bias: 'bullish', data: { subjects: [{ asset: 'XAUUSD', label: 'Vàng' }] } }),
        item({ kind: 'article', published_at: '2026-12-09T09:00:00Z', auto_bias: 'bearish', data: { subjects: [{ asset: 'XAUUSD', label: 'Vàng' }] } }),
        item({ kind: 'article', published_at: '2026-12-07T09:00:00Z', auto_bias: 'bearish', data: { subjects: [{ asset: 'XAUUSD', label: 'Vàng' }] } }),
      ],
      now,
    );
    expect(rows).toEqual([{ label: 'Vàng', up: 1, down: 1, total: 2 }]);
  });
});

describe('featuredReleaseMarkets', () => {
  it('picks upcoming release markets by volume', () => {
    const markets = featuredReleaseMarkets(
      [
        item({ id: 'small', kind: 'market', summary: 'release', published_at: '2026-12-10T00:00:00Z', data: { volume: 10, outcomes: [{ label: 'A', probability: 0.6 }] } }),
        item({ id: 'big', kind: 'market', summary: 'release', published_at: '2026-12-10T00:00:00Z', data: { volume: 1000, outcomes: [{ label: 'B', probability: 0.9 }] } }),
        item({ id: 'past', kind: 'market', summary: 'release', published_at: '2026-12-01T00:00:00Z', data: { volume: 5000, outcomes: [{ label: 'C', probability: 1 }] } }),
      ],
      now,
      5,
    );
    expect(markets.map((entry) => entry.market.id)).toEqual(['big', 'small']);
    expect(markets[0]).toMatchObject({ topLabel: 'B', topProbability: 0.9 });
  });
});
