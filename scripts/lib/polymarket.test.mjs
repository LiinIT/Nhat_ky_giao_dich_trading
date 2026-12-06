import { describe, expect, it } from 'vitest';
import { findMarketForEvent, isWithinReleaseWindow, linkPolymarketToEvents, polymarketOutcomes } from './polymarket.mjs';

const market = (title, endDate, outcomes = [{ label: '0.3%', probability: 0.4 }]) => ({
  title, url: `https://polymarket.com/event/${title}`, published_at: endDate, data: { volume: 1000, outcomes },
});
const event = (title, currency, published_at) => ({ title, currency, published_at, data: { forecast: '0.3%' } });

describe('polymarketOutcomes', () => {
  it('reads grouped bracket markets in their original order', () => {
    const outcomes = polymarketOutcomes({
      markets: [
        { groupItemTitle: '0.2%', outcomePrices: '["0.2","0.8"]', closed: false },
        { groupItemTitle: '0.3%', outcomePrices: '["0.5","0.5"]', closed: false },
        { groupItemTitle: 'old', outcomePrices: '["1","0"]', closed: true },
      ],
    });
    expect(outcomes).toEqual([{ label: '0.2%', probability: 0.2 }, { label: '0.3%', probability: 0.5 }]);
  });
});

describe('findMarketForEvent', () => {
  const markets = [
    market('November Inflation US - Monthly', '2026-12-10T13:30:00Z'),
    market('November Inflation US - Annual', '2026-12-10T13:30:00Z'),
    market('Core CPI MoM - November 2026', '2026-12-10T13:30:00Z'),
    market('Fed Decision in December?', '2026-12-10T04:59:00Z'),
    market('Fed Decision in January?', '2027-01-28T04:59:00Z'),
    market('Japan Core CPI YoY in 2026', '2026-12-11T00:00:00Z'),
  ];

  it('matches CPI variants to the right market', () => {
    expect(findMarketForEvent(event('CPI m/m', 'USD', '2026-12-10T13:30:00Z'), markets)?.title).toBe('November Inflation US - Monthly');
    expect(findMarketForEvent(event('CPI y/y', 'USD', '2026-12-10T13:30:00Z'), markets)?.title).toBe('November Inflation US - Annual');
    expect(findMarketForEvent(event('Core CPI m/m', 'USD', '2026-12-10T13:30:00Z'), markets)?.title).toBe('Core CPI MoM - November 2026');
  });

  it('picks the Fed meeting closest in time', () => {
    expect(findMarketForEvent(event('Federal Funds Rate', 'USD', '2026-12-09T19:00:00Z'), markets)?.title).toBe('Fed Decision in December?');
  });

  it('respects currency and exclusions', () => {
    expect(findMarketForEvent(event('Core CPI y/y', 'USD', '2026-12-10T13:30:00Z'), markets)).toBeNull();
    expect(findMarketForEvent(event('CPI m/m', 'EUR', '2026-12-10T13:30:00Z'), markets)).toBeNull();
  });

  it('links nothing when the market is too far in time', () => {
    expect(findMarketForEvent(event('CPI m/m', 'USD', '2026-12-25T13:30:00Z'), markets)).toBeNull();
  });
});

describe('linkPolymarketToEvents', () => {
  it('attaches market summary to the event data', () => {
    const [linked] = linkPolymarketToEvents(
      [event('CPI m/m', 'USD', '2026-12-10T13:30:00Z')],
      [market('November Inflation US - Monthly', '2026-12-10T13:30:00Z')],
    );
    expect(linked.data.polymarket).toMatchObject({ title: 'November Inflation US - Monthly', volume: 1000 });
    expect(linked.data.forecast).toBe('0.3%');
  });
});

describe('isWithinReleaseWindow', () => {
  it('keeps markets ending in the next two weeks', () => {
    const now = Date.parse('2026-12-07T00:00:00Z');
    expect(isWithinReleaseWindow('2026-12-10T00:00:00Z', now)).toBe(true);
    expect(isWithinReleaseWindow('2027-04-01T00:00:00Z', now)).toBe(false);
  });
});
