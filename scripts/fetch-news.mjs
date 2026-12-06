// Lấy tin từ các nguồn free và ghi vào bảng news_items trên Supabase.
// Chạy bởi GitHub Actions (.github/workflows/fetch-news.yml) với service_role key trong Secrets.
// Chạy local: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run fetch-news
import { createClient } from '@supabase/supabase-js';
import { XMLParser } from 'fast-xml-parser';
import { fetchEconomicCalendar, preserveActuals } from './lib/economicCalendar.mjs';
import { detectSubjects } from './lib/articleSubjects.mjs';
import { fetchReleaseMarkets, fetchTagMarkets, linkPolymarketToEvents } from './lib/polymarket.mjs';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const REQUEST_TIMEOUT_MS = 20_000;
const RETENTION_DAYS = 14;
const MAX_ARTICLES_PER_FEED = 30;
const SUMMARY_MAX_LENGTH = 300;

const RSS_FEEDS = [
  { source: 'VnExpress', url: 'https://vnexpress.net/rss/kinh-doanh.rss' },
  { source: 'CafeF', url: 'https://cafef.vn/thi-truong-chung-khoan.rss' },
  { source: 'Investing VN', url: 'https://vn.investing.com/rss/news.rss' },
  { source: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { source: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
];

const BULLISH_WORDS = ['tăng', 'bứt phá', 'phục hồi', 'kỷ lục', 'khởi sắc', 'vượt', 'lập đỉnh', 'cao nhất', 'surge', 'rally', 'jump', 'soar', 'record high', 'gain', 'rise', 'climb', 'bullish'];
const BEARISH_WORDS = ['giảm', 'lao dốc', 'bán tháo', 'sụt', 'suy thoái', 'mất', 'rơi', 'thấp nhất', 'đỏ lửa', 'plunge', 'drop', 'fall', 'crash', 'slump', 'slide', 'tumble', 'sell-off', 'bearish'];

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

async function fetchForexFactory() {
  return fetchEconomicCalendar({ fetchText, parseXml: (xml) => new XMLParser({ ignoreAttributes: true }).parse(xml), log });
}

async function loadStoredActuals(supabase) {
  const since = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString();
  const { data, error } = await supabase
    .from('news_items')
    .select('external_id, data')
    .eq('source', 'ForexFactory')
    .gte('published_at', since)
    .not('data->>actual', 'is', null);
  if (error) throw error;
  return new Map(data.map((row) => [row.external_id, row.data.actual]));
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
      auto_bias: keywordBias(title),
      data: { subjects: detectSubjects(title) },
    };
  });
}

async function collectAll() {
  const jobs = [
    { name: 'ForexFactory', run: fetchForexFactory },
    { name: 'Polymarket', run: () => fetchTagMarkets(fetchText) },
    { name: 'Polymarket releases', run: () => fetchReleaseMarkets(fetchText) },
    ...RSS_FEEDS.map((feed) => ({ name: feed.source, run: () => fetchRssFeed(feed) })),
  ];
  const results = await Promise.allSettled(jobs.map((job) => job.run()));
  const valueOf = (name) => {
    const result = results[jobs.findIndex((job) => job.name === name)];
    return result?.status === 'fulfilled' ? result.value : [];
  };
  const linkedEvents = linkPolymarketToEvents(valueOf('ForexFactory'), valueOf('Polymarket releases'));
  log.i(`[fetch-news] linked Polymarket to ${linkedEvents.filter((item) => item.data.polymarket).length} events`);
  return results.flatMap((result, index) => {
    if (jobs[index].name === 'ForexFactory' && result.status === 'fulfilled') return linkedEvents;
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

async function setRefreshStatus(supabase, status, error = null) {
  const requestId = process.env.REQUEST_ID;
  if (!requestId) return;
  const { error: updateError } = await supabase
    .from('news_refresh_requests')
    .update({ status, error, updated_at: new Date().toISOString() })
    .eq('id', requestId);
  if (updateError) log.w('[fetch-news] refresh status update failed', updateError);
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
  await setRefreshStatus(supabase, 'running');
  try {
    await syncNews(supabase);
    await setRefreshStatus(supabase, 'done');
  } catch (error) {
    await setRefreshStatus(supabase, 'failed', error instanceof Error ? error.message : String(error));
    throw error;
  }
}

async function syncNews(supabase) {

  const collected = dedupe(await collectAll());
  const storedActuals = await loadStoredActuals(supabase).catch((error) => {
    log.w('[fetch-news] could not load stored actuals', error);
    return new Map();
  });
  const items = preserveActuals(collected.map((item) => ({ ...item, data: item.data ?? {} })), storedActuals).map((item) => ({
    ...item,
    fetched_at: new Date().toISOString(),
  }));
  if (!items.length) throw new Error('All sources failed');

  const { error: upsertError } = await supabase.from('news_items').upsert(items, { onConflict: 'source,external_id' });
  if (upsertError) throw upsertError;
  log.i(`[fetch-news] upserted ${items.length} items`);

  await pruneOldItems(supabase).catch((error) => log.w('[fetch-news] prune failed', error));
}

main().catch((error) => {
  log.e('[fetch-news] failed', error);
  process.exit(1);
});
