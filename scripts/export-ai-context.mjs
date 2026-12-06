// Xuất tin mới nhất từ Supabase ra ai-context.md để Claude Code đọc.
import { writeFileSync } from 'node:fs';
import { createAdminClient, log } from './lib/supabaseAdmin.mjs';

const HOUR_MS = 60 * 60_000;
const ARTICLE_LOOKBACK_MS = 24 * HOUR_MS;
const EVENT_LOOKBACK_MS = 24 * HOUR_MS;
const EVENT_LOOKAHEAD_MS = 72 * HOUR_MS;
const MAX_ARTICLES = 60;
const MAX_MARKETS = 15;
const MAX_UNREVIEWED = 40;
const OUTPUT_FILE = 'ai-context.md';

const supabase = createAdminClient();
const now = Date.now();
const iso = (ms) => new Date(ms).toISOString();

async function query(builder) {
  const { data, error } = await builder;
  if (error) throw error;
  return data;
}

const [events, markets, articles, unreviewed] = await Promise.all([
  query(
    supabase.from('news_items').select('title, currency, impact, published_at, data')
      .eq('kind', 'event').in('impact', ['High', 'Medium'])
      .gte('published_at', iso(now - EVENT_LOOKBACK_MS)).lte('published_at', iso(now + EVENT_LOOKAHEAD_MS))
      .order('published_at'),
  ),
  query(supabase.from('news_items').select('title, data').eq('kind', 'market').order('fetched_at', { ascending: false }).limit(MAX_MARKETS)),
  query(
    supabase.from('news_items').select('source, title, summary, published_at')
      .eq('kind', 'article').gte('published_at', iso(now - ARTICLE_LOOKBACK_MS))
      .order('published_at', { ascending: false }).limit(MAX_ARTICLES),
  ),
  query(
    supabase.from('news_items').select('id, kind, source, title, summary, currency, impact, data')
      .is('ai_bias', null).in('kind', ['article', 'event']).gte('published_at', iso(now - 2 * ARTICLE_LOOKBACK_MS))
      .order('published_at', { ascending: false }).limit(MAX_UNREVIEWED),
  ),
]);

const lines = [
  `# Dữ liệu thị trường — ${new Date(now).toISOString()} (UTC)`,
  '',
  '## Lịch kinh tế (High/Medium, 24h trước → 72h tới)',
  ...events.map((e) => `- ${e.published_at} | ${e.currency} | ${e.impact} | ${e.title} | dự báo ${e.data?.forecast || '?'} | kỳ trước ${e.data?.previous || '?'}`),
  '',
  '## Polymarket (xác suất thị trường dự đoán)',
  ...markets.map((m) => `- ${m.title}: ${(m.data?.outcomes ?? []).slice(0, 4).map((o) => `${o.label} ${Math.round(o.probability * 100)}%`).join(', ')}`),
  '',
  '## Tin 24h qua',
  ...articles.map((a) => `- [${a.source}] ${a.title}${a.summary ? ` — ${a.summary.slice(0, 160)}` : ''}`),
  '',
  '## Tin cần đánh giá (trả về trong news_evaluations, giữ nguyên id)',
  ...unreviewed.map((item) =>
    item.kind === 'event'
      ? `- id=${item.id} | SỰ KIỆN ${item.currency} (${item.impact}): ${item.title} — dự báo ${item.data?.forecast || '?'}, kỳ trước ${item.data?.previous || '?'}`
      : `- id=${item.id} | TIN (${item.source}): ${item.title}${item.summary ? ` — ${item.summary.slice(0, 160)}` : ''}`,
  ),
];

writeFileSync(OUTPUT_FILE, lines.join('\n'));
log.i(`[export-ai-context] events=${events.length} markets=${markets.length} articles=${articles.length} unreviewed=${unreviewed.length}`);
