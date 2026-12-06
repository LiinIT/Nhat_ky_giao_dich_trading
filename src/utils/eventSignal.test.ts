import { describe, expect, it } from 'vitest';
import type { NewsItem } from '../types/news';
import { eventSignal } from './eventSignal';

function event(overrides: Partial<NewsItem>): NewsItem {
  return {
    id: 'e', source: 'ForexFactory', kind: 'event', title: 'CPI m/m', url: null, summary: null,
    published_at: '2026-12-10T13:30:00.000Z', currency: 'USD', impact: 'High', auto_bias: 'neutral', fetched_at: '',
    ai_bias: null, ai_summary: null, ai_assets: null, data: { forecast: '0.3%', previous: '0.2%' }, ...overrides,
  };
}

describe('eventSignal', () => {
  it('USD inflation expected higher → USD strong, SELL gold and NQ', () => {
    expect(eventSignal(event({}), false)).toMatchObject({
      priority: { strength: 'strong', basis: 'forecast' },
      assets: { gold: 'sell', nasdaq: 'sell', isDirect: true },
    });
  });

  it('unemployment expected higher → USD weak, BUY gold and NQ', () => {
    const signal = eventSignal(event({ title: 'Unemployment Rate', data: { forecast: '4.3%', previous: '4.1%' } }), false);
    expect(signal.priority?.strength).toBe('weak');
    expect(signal.assets).toMatchObject({ gold: 'buy', nasdaq: 'buy' });
  });

  it('prefers the Polymarket crowd over forecast vs previous', () => {
    const polymarket = { title: 'CPI', url: '', volume: 1, outcomes: [{ label: '0.2%', probability: 0.7 }, { label: '0.3%', probability: 0.3 }] };
    const signal = eventSignal(event({ data: { forecast: '0.3%', previous: '0.2%', polymarket } }), false);
    expect(signal.priority).toMatchObject({ strength: 'weak', basis: 'crowd' });
    expect(signal.assets).toMatchObject({ gold: 'buy', nasdaq: 'buy' });
  });

  it('uses AI only when unlocked and keeps NQ neutral for non-USD events', () => {
    const ecb = event({ title: 'Main Refinancing Rate', currency: 'EUR', ai_bias: 'bullish', data: { forecast: '2.0%', previous: '2.0%' } });
    expect(eventSignal(ecb, false).priority).toBeNull();
    expect(eventSignal(ecb, true)).toMatchObject({ priority: { strength: 'strong', basis: 'ai' }, assets: { gold: 'buy', nasdaq: 'neutral', isDirect: false } });
  });
});
