import { describe, expect, it } from 'vitest';
import type { NewsItem } from '../types/news';
import { countdownUrgency, formatCountdown, formatPreciseCountdown, headlineEvents, hotArticles, upcomingEvents } from './newsRanking';

const now = new Date('2026-06-01T12:00:00Z').getTime();
const minutes = (n: number) => new Date(now + n * 60_000).toISOString();

function item(overrides: Partial<NewsItem>): NewsItem {
  return {
    id: Math.random().toString(36), source: 'X', kind: 'article', title: 't', url: null, summary: null,
    published_at: minutes(-10), currency: null, impact: null, auto_bias: 'neutral', fetched_at: minutes(0),
    ai_bias: null, ai_summary: null, ai_assets: null, data: {}, ...overrides,
  };
}

describe('upcomingEvents', () => {
  it('keeps only future High/Medium events in the horizon, sorted by time', () => {
    const events = upcomingEvents(
      [
        item({ id: 'late', kind: 'event', impact: 'High', published_at: minutes(120) }),
        item({ id: 'soon', kind: 'event', impact: 'Medium', published_at: minutes(30) }),
        item({ id: 'low', kind: 'event', impact: 'Low', published_at: minutes(40) }),
        item({ id: 'past', kind: 'event', impact: 'High', published_at: minutes(-5) }),
        item({ id: 'far', kind: 'event', impact: 'High', published_at: minutes(60 * 72) }),
      ],
      now, 48 * 60 * 60_000, 10,
    );
    expect(events.map((e) => e.id)).toEqual(['soon', 'late']);
  });
});

describe('hotArticles', () => {
  it('ranks AI-flagged articles above plain recent ones when AI is visible', () => {
    const ranked = hotArticles(
      [item({ id: 'plain', published_at: minutes(-5) }), item({ id: 'ai', published_at: minutes(-120), ai_bias: 'bearish' })],
      now, 5, true,
    );
    expect(ranked[0].id).toBe('ai');
    expect(hotArticles(ranked, now, 5, false)[0].id).toBe('plain');
  });

  it('drops articles older than 24h', () => {
    expect(hotArticles([item({ published_at: minutes(-60 * 30) })], now, 5, true)).toEqual([]);
  });
});

describe('formatCountdown / countdownUrgency', () => {
  it('formats minutes, hours and days', () => {
    expect(formatCountdown(minutes(45), now)).toBe('45 phút');
    expect(formatCountdown(minutes(125), now)).toBe('2h05');
    expect(formatCountdown(minutes(60 * 26), now)).toBe('1 ngày 2h');
  });

  it('classifies urgency', () => {
    expect(countdownUrgency(minutes(30), now)).toBe('urgent');
    expect(countdownUrgency(minutes(180), now)).toBe('soon');
    expect(countdownUrgency(minutes(600), now)).toBe('later');
  });
});

describe('headlineEvents', () => {
  it('keeps upcoming High-impact events within the horizon, USD first then by time', () => {
    const events = headlineEvents(
      [
        item({ id: 'eur-soon', kind: 'event', impact: 'High', currency: 'EUR', published_at: minutes(10) }),
        item({ id: 'usd-later', kind: 'event', impact: 'High', currency: 'USD', published_at: minutes(300) }),
        item({ id: 'usd-soon', kind: 'event', impact: 'High', currency: 'USD', published_at: minutes(60) }),
        item({ id: 'usd-medium', kind: 'event', impact: 'Medium', currency: 'USD', published_at: minutes(30) }),
        item({ id: 'usd-past', kind: 'event', impact: 'High', currency: 'USD', published_at: minutes(-5) }),
        item({ id: 'usd-far', kind: 'event', impact: 'High', currency: 'USD', published_at: minutes(60 * 24 * 9) }),
      ],
      now, 7 * 24 * 60 * 60_000, 5,
    );
    expect(events.map((e) => e.id)).toEqual(['usd-soon', 'usd-later', 'eur-soon']);
  });
});

describe('formatPreciseCountdown', () => {
  it('shows seconds under an hour', () => {
    expect(formatPreciseCountdown(minutes(5), now)).toBe('05:00');
    expect(formatPreciseCountdown(minutes(90), now)).toBe('1h 30m');
    expect(formatPreciseCountdown(minutes(60 * 50), now)).toBe('2n 2h');
  });
});
