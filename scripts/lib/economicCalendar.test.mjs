import { describe, expect, it } from 'vitest';
import { eventBias, mergeActuals, parseIndicatorValue, parseMyfxbookItem, preserveActuals, titleSimilarity } from './economicCalendar.mjs';

const ffEvent = (title, currency, iso) => ({ external_id: `${iso}|${currency}|${title}`, title, currency, published_at: iso, data: { forecast: '200K', previous: '180K' } });

describe('parseIndicatorValue', () => {
  it('handles units, signs and thousand separators', () => {
    expect(parseIndicatorValue('-0.3%')).toBe(-0.3);
    expect(parseIndicatorValue('$1,179.1B')).toBe(1179.1);
    expect(parseIndicatorValue('')).toBeNull();
  });
});

describe('eventBias', () => {
  it('treats unemployment as inverse', () => {
    expect(eventBias('Non-Farm Employment Change', '200K', '180K')).toBe('bullish');
    expect(eventBias('Unemployment Rate', '4.3%', '4.1%')).toBe('bearish');
  });
});

describe('titleSimilarity', () => {
  it('ignores country prefixes and filler words', () => {
    expect(titleSimilarity('United States Nonfarm Payrolls', 'Non-Farm Payrolls')).toBeGreaterThan(0);
    expect(titleSimilarity('Japan Foreign Exchange Reserves', 'Foreign Exchange Reserves')).toBe(1);
  });
});

describe('parseMyfxbookItem', () => {
  it('extracts currency and table values', () => {
    const item = parseMyfxbookItem({
      title: 'Japan Foreign Exchange Reserves',
      link: 'https://www.myfxbook.com/forex-economic-calendar/japan/foreign-exchange-reserves',
      pubDate: 'Sun, 6 Dec 2026 23:50 GMT',
      description: "<table><tr><th>Time left</th></tr><tr><td>17h</td><td><span></span></td><td> $1179.1B </td><td></td><td>$1185.0B</td></tr></table>",
    });
    expect(item).toMatchObject({ currency: 'JPY', previous: '$1179.1B', consensus: '', actual: '$1185.0B' });
    expect(item.time).toBe(Date.parse('2026-12-06T23:50:00Z'));
  });
});

describe('mergeActuals', () => {
  const iso = '2026-12-04T13:30:00.000Z';
  const events = [ffEvent('Non-Farm Employment Change', 'USD', iso), ffEvent('Unemployment Rate', 'USD', iso)];
  const releases = [
    { title: 'United States Non Farm Payrolls Employment Change', currency: 'USD', time: Date.parse(iso), actual: '227K' },
    { title: 'United States Unemployment Rate', currency: 'USD', time: Date.parse(iso) + 60_000, actual: '4.2%' },
  ];

  it('matches by currency, time window and title', () => {
    const merged = mergeActuals(events, releases);
    expect(merged[0].data.actual).toBe('227K');
    expect(merged[1].data.actual).toBe('4.2%');
  });

  it('ignores releases of other currencies or far away in time', () => {
    const merged = mergeActuals(events, [{ ...releases[0], currency: 'EUR' }, { ...releases[1], time: Date.parse(iso) + 3_600_000 }]);
    expect(merged.every((event) => !event.data.actual)).toBe(true);
  });
});

describe('preserveActuals', () => {
  it('keeps actual values already stored when the feed no longer lists them', () => {
    const event = ffEvent('CPI m/m', 'USD', '2026-12-01T13:30:00.000Z');
    const [kept] = preserveActuals([event], new Map([[event.external_id, '0.3%']]));
    expect(kept.data.actual).toBe('0.3%');
  });
});
