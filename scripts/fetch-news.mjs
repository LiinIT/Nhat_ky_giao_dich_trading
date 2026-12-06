// Lấy tin từ các nguồn free và ghi vào bảng news_items trên Supabase.
// Chạy bởi GitHub Actions (.github/workflows/fetch-news.yml) với service_role key trong Secrets.
// Chạy local: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run fetch-news
import { createClient } from '@supabase/supabase-js';
import { XMLParser } from 'fast-xml-parser';
import { reviewNewsWithAi } from './ai-news-review.mjs';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const REQUEST_TIMEOUT_MS = 20_000;
const RETENTION_DAYS = 14;
const MAX_ARTICLES_PER_FEED = 30;
const POLYMARKET_LIMIT_PER_TAG = 12;
const SUMMARY_MAX_LENGTH = 300;

const RSS_FEEDS = [
  { source: 'VnExpress', url: 'https://vnexpress.net/rss/kinh-doanh.rss' },
  { source: 'CafeF', url: 'https://cafef.vn/thi-truong-chung-khoan.rss' },
  { source: 'Investing VN', url: 'https://vn.investing.com/rss/news.rss' },
  { source: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { source: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
];

const POLYMARKET_TAGS = ['economy', 'fed-rates', 'crypto'];

const BULLISH_WORDS = ['tăng', 'bứt phá', 'phục hồi', 'kỷ lục', 'khởi sắc', 'surge', 'rally', 'jump', 'soar', 'record high', 'gain', 'bullish'];
const BEARISH_WORDS = ['giảm', 'lao dốc', 'bán tháo', 'sụt', 'suy thoái', 'plunge', 'drop', 'fall', 'crash', 'slump', 'sell-off', 'bearish'];
const INVERSE_INDICATORS = ['unemployment', 'jobless', 'claims'];

const log = {
  i: (message) => console.info(`${new Date().toISOString()} INFO ${message}`),
  w: (message, error) => console.warn(`${new Date().toISOString()} WARN ${message}`, error?.message ?? ''),
  e: (message, error) => console.error(`${new Date().toISOString()} ERROR ${message}`, error),
};

async function fetchText(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; trading-journal-news/1.0)' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

function stripHtml(text) {
  return String(text ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

function keywordBias(text) {
  const lower = text.toLowerCase();
  const score =
    BULLISH_WORDS.filter((word) => lower.includes(word)).length -
    BEARISH_WORDS.filter((word) => lower.includes(word)).length;
  if (score > 0) return 'bullish';
  if (score < 0) return 'bearish';
  return 'neutral';
}

function parseIndicatorValue(text) {
  const match = String(text ?? '').replace(',', '.').match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function eventBias(title, forecastText, previousText) {
  const forecast = parseIndicatorValue(forecastText);
  const previous = parseIndicatorValue(previousText);
  if (forecast === null || previous === null || forecast === previous) return 'neutral';
  const isInverse = INVERSE_INDICATORS.some((word) => title.toLowerCase().includes(word));
  const isHigher = forecast > previous;
  return isHigher !== isInverse ? 'bullish' : 'bearish';
}

async function fetchForexFactory() {
  const events = JSON.parse(await fetchText('https://nfs.faireconomy.media/ff_calendar_thisweek.json'));
  return events.map((event) => ({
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
}

function polymarketOutcomes(event) {
  const openMarkets = (event.markets ?? []).filter((market) => !market.closed);
  if (openMarkets.length === 1) {
    const [market] = openMarkets;
    const labels = JSON.parse(market.outcomes ?? '[]');
    const prices = JSON.parse(market.outcomePrices ?? '[]');
    return labels.map((label, index) => ({ label, probability: Number(prices[index] ?? 0) }));
  }
  return openMarkets
    .map((market) => ({
      label: market.groupItemTitle || market.question,
      probability: Number(JSON.parse(market.outcomePrices ?? '[]')[0] ?? 0),
    }))
    .sort((a, b) => b.probability - a.probability);
}

async function fetchPolymarket() {
  const items = [];
  for (const tag of POLYMARKET_TAGS) {
    const url = `https://gamma-api.polymarket.com/events?closed=false&active=true&tag_slug=${tag}&order=volume&ascending=false&limit=${POLYMARKET_LIMIT_PER_TAG}`;
    const events = JSON.parse(await fetchText(url));
    for (const event of events) {
      items.push({
        source: 'Polymarket',
        external_id: String(event.id),
        kind: 'market',
        title: event.title,
        url: `https://polymarket.com/event/${event.slug}`,
        summary: tag,
        published_at: event.endDate ?? null,
        auto_bias: null,
        data: { outcomes: polymarketOutcomes(event), volume: Math.round(Number(event.volume ?? 0)) },
      });
    }
  }
  return items;
}

async function fetchRssFeed({ source, url }) {
  const parser = new XMLParser({ ignoreAttributes: true });
  const xml = parser.parse(await fetchText(url));
  const rawItems = xml?.rss?.channel?.item ?? [];
  const items = Array.isArray(rawItems) ? rawItems : [rawItems];
  return items.slice(0, MAX_ARTICLES_PER_FEED).map((item) => {
    const title = stripHtml(item.title);
    const summary = stripHtml(item.description).slice(0, SUMMARY_MAX_LENGTH);
    const publishedAt = item.pubDate ? new Date(item.pubDate) : null;
    return {
      source,
      external_id: String(item.guid ?? item.link ?? title),
      kind: 'article',
      title,
      url: item.link ?? null,
      summary: summary || null,
      published_at: publishedAt && !Number.isNaN(publishedAt.getTime()) ? publishedAt.toISOString() : null,
      auto_bias: keywordBias(`${title} ${summary}`),
      data: {},
    };
  });
}

async function collectAll() {
  const jobs = [
    { name: 'ForexFactory', run: fetchForexFactory },
    { name: 'Polymarket', run: fetchPolymarket },
    ...RSS_FEEDS.map((feed) => ({ name: feed.source, run: () => fetchRssFeed(feed) })),
  ];
  const results = await Promise.allSettled(jobs.map((job) => job.run()));
  return results.flatMap((result, index) => {
    if (result.status === 'fulfilled') {
      log.i(`[fetch-news] ${jobs[index].name}: ${result.value.length} items`);
      return result.value;
    }
    log.w(`[fetch-news] ${jobs[index].name} failed`, result.reason);
    return [];
  });
}

function dedupe(items) {
  const byKey = new Map(items.map((item) => [`${item.source}|${item.external_id}`, item]));
  return [...byKey.values()];
}

async function pruneOldItems(supabase) {
  const { data: reviewed, error: reviewedError } = await supabase.from('news_reviews').select('news_id');
  if (reviewedError) throw reviewedError;
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString();
  let query = supabase.from('news_items').delete().lt('fetched_at', cutoff);
  const keepIds = [...new Set(reviewed.map((row) => row.news_id))];
  if (keepIds.length) query = query.not('id', 'in', `(${keepIds.join(',')})`);
  const { error } = await query;
  if (error) throw error;
}

async function main() {
  if (process.env.DRY_RUN) {
    const items = dedupe(await collectAll());
    log.i(`[fetch-news] dry run: ${items.length} items, sample: ${JSON.stringify(items.slice(0, 2))}`);
    return;
  }
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

  const items = dedupe(await collectAll()).map((item) => ({ ...item, fetched_at: new Date().toISOString() }));
  if (!items.length) throw new Error('All sources failed');

  const { error: upsertError } = await supabase.from('news_items').upsert(items, { onConflict: 'source,external_id' });
  if (upsertError) throw upsertError;
  log.i(`[fetch-news] upserted ${items.length} items`);

  await pruneOldItems(supabase).catch((error) => log.w('[fetch-news] prune failed', error));
  await reviewNewsWithAi(supabase, log).catch((error) => log.w('[fetch-news] AI review failed', error));
}

main().catch((error) => {
  log.e('[fetch-news] failed', error);
  process.exit(1);
});
