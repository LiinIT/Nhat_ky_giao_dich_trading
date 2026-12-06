import type { NewsItem } from '../types/news';

const NEARBY_WINDOW_MS = 30 * 60_000;
const HIGH_IMPACT = 'High';

export function findNearbyHighImpactEvents(news: NewsItem[], at: Date): NewsItem[] {
  const time = at.getTime();
  if (Number.isNaN(time)) return [];
  return news.filter((item) => {
    if (item.kind !== 'event' || item.impact !== HIGH_IMPACT || !item.published_at) return false;
    return Math.abs(new Date(item.published_at).getTime() - time) <= NEARBY_WINDOW_MS;
  });
}

export function upcomingHighImpactEvents(news: NewsItem[], now: Date, horizonMs: number): NewsItem[] {
  const start = now.getTime();
  return news
    .filter((item) => {
      if (item.kind !== 'event' || item.impact !== HIGH_IMPACT || !item.published_at) return false;
      const time = new Date(item.published_at).getTime();
      return time >= start && time <= start + horizonMs;
    })
    .sort((a, b) => (a.published_at ?? '').localeCompare(b.published_at ?? ''));
}
