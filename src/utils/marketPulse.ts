import type { NewsItem } from '../types/news';
import { eventPriority } from './eventPriority';
import { topOutcome } from './polymarketMatch';

const HOUR_MS = 3_600_000;
const NEWS_WINDOW_MS = 24 * HOUR_MS;
const BASIS_WEIGHT = { actual: 2, forecast: 1, ai: 1, crowd: 1 } as const;
const IMPACT_WEIGHT: Record<string, number> = { High: 2, Medium: 1 };

export interface CurrencyStrengthRow {
  currency: string;
  score: number;
  strong: number;
  weak: number;
  confirmed: number;
}

export function currencyStrength(events: NewsItem[], from: number, to: number): CurrencyStrengthRow[] {
  const rows = new Map<string, CurrencyStrengthRow>();
  for (const event of events) {
    if (event.kind !== 'event' || !event.published_at) continue;
    const time = new Date(event.published_at).getTime();
    if (time < from || time >= to) continue;
    const priority = eventPriority(event, false);
    if (!priority) continue;
    const weight = BASIS_WEIGHT[priority.basis] * (IMPACT_WEIGHT[event.impact ?? ''] ?? 0);
    if (!weight) continue;
    const row = rows.get(priority.currency) ?? { currency: priority.currency, score: 0, strong: 0, weak: 0, confirmed: 0 };
    const isStrong = priority.strength === 'strong';
    row.score += isStrong ? weight : -weight;
    row.strong += isStrong ? 1 : 0;
    row.weak += isStrong ? 0 : 1;
    row.confirmed += priority.basis === 'actual' ? 1 : 0;
    rows.set(priority.currency, row);
  }
  return [...rows.values()].sort((a, b) => b.score - a.score);
}

export interface SubjectSentimentRow {
  label: string;
  up: number;
  down: number;
  total: number;
}

export function newsSentimentBySubject(news: NewsItem[], now: number): SubjectSentimentRow[] {
  const rows = new Map<string, SubjectSentimentRow>();
  for (const item of news) {
    if (item.kind !== 'article' || !item.published_at) continue;
    if (now - new Date(item.published_at).getTime() > NEWS_WINDOW_MS) continue;
    for (const subject of item.data.subjects ?? []) {
      const row = rows.get(subject.label) ?? { label: subject.label, up: 0, down: 0, total: 0 };
      row.total += 1;
      row.up += item.auto_bias === 'bullish' ? 1 : 0;
      row.down += item.auto_bias === 'bearish' ? 1 : 0;
      rows.set(subject.label, row);
    }
  }
  return [...rows.values()].sort((a, b) => b.total - a.total);
}

export interface FeaturedMarket {
  market: NewsItem;
  topLabel: string;
  topProbability: number;
}

export function featuredReleaseMarkets(news: NewsItem[], now: number, limit: number): FeaturedMarket[] {
  return news
    .filter((item) => item.kind === 'market' && item.summary === 'release' && new Date(item.published_at ?? 0).getTime() > now)
    .sort((a, b) => (b.data.volume ?? 0) - (a.data.volume ?? 0))
    .slice(0, limit)
    .flatMap((market) => {
      const top = topOutcome(market.data.outcomes ?? []);
      return top ? [{ market, topLabel: top.label, topProbability: top.probability }] : [];
    });
}
