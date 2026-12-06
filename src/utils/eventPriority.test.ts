import { describe, expect, it } from 'vitest';
import type { NewsItem } from '../types/news';
import { eventPriority, groupCalendarWeeks, isAwaitingActual, startOfWeek } from './eventPriority';

function event(overrides: Partial<NewsItem> & { data?: NewsItem['data'] }): NewsItem {
  return {
    id: Math.random().toString(36), source: 'ForexFactory', kind: 'event', title: 'Non-Farm Employment Change', url: null,
    summary: null, published_at: '2026-12-04T13:30:00.000Z', currency: 'USD', impact: 'High', auto_bias: 'neutral',
    fetched_at: '', ai_bias: null, ai_summary: null, ai_assets: null, data: { forecast: '200K', previous: '180K' }, ...overrides,
  };
}

describe('eventPriority', () => {
  it('uses actual vs forecast once released', () => {
    expect(eventPriority(event({ data: { forecast: '200K', previous: '180K', actual: '250K' } }), false)).toEqual({ strength: 'strong', currency: 'USD', basis: 'actual' });
    expect(eventPriority(event({ data: { forecast: '200K', previous: '180K', actual: '150K' } }), false)?.strength).toBe('weak');
  });

  it('inverts unemployment-type indicators', () => {
    const unemployment = event({ title: 'Unemployment Rate', data: { forecast: '4.1%', previous: '4.1%', actual: '4.3%' } });
    expect(eventPriority(unemployment, false)?.strength).toBe('weak');
  });

  it('prefers AI bias over forecast before release, only when visible', () => {
    const withAi = event({ ai_bias: 'bearish' });
    expect(eventPriority(withAi, true)).toEqual({ strength: 'weak', currency: 'USD', basis: 'ai' });
    expect(eventPriority(withAi, false)).toEqual({ strength: 'strong', currency: 'USD', basis: 'forecast' });
  });

  it('returns null without enough data', () => {
    expect(eventPriority(event({ data: {} }), false)).toBeNull();
    expect(eventPriority(event({ currency: 'All' }), false)).toBeNull();
  });
});

describe('groupCalendarWeeks', () => {
  it('keeps only this week and next week, grouped by day', () => {
    const now = new Date(2026, 11, 9, 10);
    const at = (day: number, hour: number) => new Date(2026, 11, day, hour).toISOString();
    const weeks = groupCalendarWeeks(
      [event({ published_at: at(8, 9) }), event({ published_at: at(8, 15) }), event({ published_at: at(16, 9) }), event({ published_at: at(1, 9) }), event({ published_at: at(22, 9) })],
      now,
    );
    expect(weeks.map((week) => week.label)).toEqual(['Tuần này', 'Tuần sau']);
    expect(weeks[0].days).toHaveLength(1);
    expect(weeks[0].days[0].events).toHaveLength(2);
    expect(weeks[1].days[0].events).toHaveLength(1);
  });

  it('starts weeks on Monday', () => {
    expect(startOfWeek(new Date(2026, 11, 6)).getDay()).toBe(1);
    expect(startOfWeek(new Date(2026, 11, 6)).getDate()).toBe(30);
  });
});

describe('isAwaitingActual', () => {
  it('is true shortly after release when numbers are expected', () => {
    const released = event({ published_at: new Date(Date.now() - 5 * 60_000).toISOString() });
    expect(isAwaitingActual(released, Date.now())).toBe(true);
    expect(isAwaitingActual({ ...released, data: { ...released.data, actual: '1' } }, Date.now())).toBe(false);
    expect(isAwaitingActual(event({ published_at: new Date(Date.now() + 60_000).toISOString() }), Date.now())).toBe(false);
  });
});
