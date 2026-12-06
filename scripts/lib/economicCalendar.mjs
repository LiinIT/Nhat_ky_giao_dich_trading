// Lịch kinh tế: ForexFactory (tuần này + tuần sau) + số liệu thực tế từ Myfxbook RSS.
const FF_URLS = [
  'https://nfs.faireconomy.media/ff_calendar_thisweek.json',
  'https://nfs.faireconomy.media/ff_calendar_nextweek.json',
];
const MYFXBOOK_RSS_URL = 'https://www.myfxbook.com/rss/forex-economic-calendar-events';
const MATCH_WINDOW_MS = 3 * 60_000;
const MIN_TITLE_SIMILARITY = 0.25;

export const INVERSE_INDICATORS = ['unemployment', 'jobless', 'claims'];

const COUNTRY_CURRENCY = {
  'united-states': 'USD', 'euro-area': 'EUR', germany: 'EUR', france: 'EUR', italy: 'EUR', spain: 'EUR',
  'united-kingdom': 'GBP', japan: 'JPY', canada: 'CAD', australia: 'AUD', 'new-zealand': 'NZD',
  switzerland: 'CHF', china: 'CNY',
};
const COUNTRY_PREFIXES = [
  'united states', 'euro area', 'eurozone', 'germany', 'france', 'italy', 'spain', 'united kingdom', 'uk',
  'japan', 'canada', 'australia', 'new zealand', 'switzerland', 'china', 'us',
];
const STOP_WORDS = new Set(['the', 'of', 'and', 'm', 'q', 'y', 'mom', 'yoy', 'qoq', 's', 'a', 'flash', 'prel', 'final']);

export function parseIndicatorValue(text) {
  const match = String(text ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

export function eventBias(title, forecastText, previousText) {
  const forecast = parseIndicatorValue(forecastText);
  const previous = parseIndicatorValue(previousText);
  if (forecast === null || previous === null || forecast === previous) return 'neutral';
  const isInverse = INVERSE_INDICATORS.some((word) => title.toLowerCase().includes(word));
  return forecast > previous !== isInverse ? 'bullish' : 'bearish';
}

function tokenize(title) {
  let lower = title.toLowerCase();
  for (const prefix of COUNTRY_PREFIXES) {
    if (lower.startsWith(`${prefix} `)) {
      lower = lower.slice(prefix.length + 1);
      break;
    }
  }
  return new Set(lower.replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((word) => word && !STOP_WORDS.has(word)));
}

export function titleSimilarity(a, b) {
  const left = tokenize(a);
  const right = tokenize(b);
  if (!left.size || !right.size) return 0;
  const shared = [...left].filter((word) => right.has(word)).length;
  return shared / Math.min(left.size, right.size);
}

function cellText(html) {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

export function parseMyfxbookItem(item) {
  const description = String(item.description ?? '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");
  const cells = [...description.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((match) => cellText(match[1]));
  const country = String(item.link ?? '').match(/forex-economic-calendar\/([^/]+)\//)?.[1] ?? '';
  return {
    title: String(item.title ?? ''),
    currency: COUNTRY_CURRENCY[country] ?? null,
    time: new Date(item.pubDate).getTime(),
    previous: cells[2] || '',
    consensus: cells[3] || '',
    actual: cells[4] || '',
  };
}

export function mergeActuals(events, releases) {
  return events.map((event) => {
    const eventTime = new Date(event.published_at).getTime();
    const candidates = releases.filter(
      (release) => release.actual && release.currency === event.currency && Math.abs(release.time - eventTime) <= MATCH_WINDOW_MS,
    );
    const best = candidates
      .map((release) => ({ release, score: titleSimilarity(release.title, event.title) }))
      .sort((a, b) => b.score - a.score)[0];
    const isConfident = best && (best.score >= MIN_TITLE_SIMILARITY || candidates.length === 1);
    return isConfident ? { ...event, data: { ...event.data, actual: best.release.actual } } : event;
  });
}

async function fetchForexFactoryWeek(url, fetchText) {
  try {
    return JSON.parse(await fetchText(url));
  } catch (error) {
    if (String(error?.message).includes('HTTP 404')) return [];
    throw error;
  }
}

export async function fetchEconomicCalendar({ fetchText, parseXml, log }) {
  const weeks = await Promise.all(FF_URLS.map((url) => fetchForexFactoryWeek(url, fetchText)));
  const events = weeks.flat().map((event) => ({
    source: 'ForexFactory',
    external_id: `${event.date}|${event.country}|${event.title}`,
    kind: 'event',
    title: event.title,
    url: 'https://www.forexfactory.com/calendar',
    published_at: new Date(event.date).toISOString(),
    currency: event.country,
    impact: event.impact,
    auto_bias: eventBias(event.title, event.forecast, event.previous),
    data: { forecast: event.forecast, previous: event.previous },
  }));

  let releases = [];
  try {
    const xml = parseXml(await fetchText(MYFXBOOK_RSS_URL));
    const rawItems = xml?.rss?.channel?.item ?? [];
    releases = (Array.isArray(rawItems) ? rawItems : [rawItems]).map(parseMyfxbookItem);
  } catch (error) {
    log.w('[calendar] Myfxbook actuals unavailable', error);
  }
  const merged = mergeActuals(events, releases);
  log.i(`[calendar] events=${events.length} releases=${releases.length} withActual=${merged.filter((e) => e.data.actual).length}`);
  return merged;
}

export function preserveActuals(events, existingActuals) {
  return events.map((event) =>
    event.data.actual || !existingActuals.has(event.external_id)
      ? event
      : { ...event, data: { ...event.data, actual: existingActuals.get(event.external_id) } },
  );
}
