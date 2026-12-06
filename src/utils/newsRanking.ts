import type { NewsItem } from '../types/news';
import { i18n } from '../i18n';

const HOUR_MS = 60 * 60_000;
const HOT_WINDOW_MS = 24 * HOUR_MS;
const IMPACT_ORDER: Record<string, number> = { High: 0, Medium: 1, Low: 2 };

export function hotArticles(news: NewsItem[], now: number, limit: number, includeAi: boolean): NewsItem[] {
  const score = (item: NewsItem) => {
    const ageHours = (now - new Date(item.published_at ?? 0).getTime()) / HOUR_MS;
    const aiBoost = includeAi && item.ai_bias && item.ai_bias !== 'neutral' ? 3 : 0;
    const hasSubject = (item.data.subjects?.length ?? 0) > 0;
    const hasDirection = Boolean(item.auto_bias && item.auto_bias !== 'neutral');
    const keywordBoost = (hasSubject ? 1 : 0) + (hasSubject && hasDirection ? 1 : 0);
    return aiBoost + keywordBoost - ageHours / 6;
  };
  return news
    .filter((item) => item.kind === 'article' && item.published_at && now - new Date(item.published_at).getTime() <= HOT_WINDOW_MS)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export function upcomingEvents(news: NewsItem[], now: number, horizonMs: number, limit: number): NewsItem[] {
  return news
    .filter((item) => {
      if (item.kind !== 'event' || !item.published_at || !(item.impact === 'High' || item.impact === 'Medium')) return false;
      const time = new Date(item.published_at).getTime();
      return time >= now && time <= now + horizonMs;
    })
    .sort((a, b) => {
      const timeDiff = new Date(a.published_at ?? 0).getTime() - new Date(b.published_at ?? 0).getTime();
      return timeDiff || (IMPACT_ORDER[a.impact ?? ''] ?? 3) - (IMPACT_ORDER[b.impact ?? ''] ?? 3);
    })
    .slice(0, limit);
}

export function formatCountdown(targetIso: string | null, now: number): string {
  if (!targetIso) return '';
  const totalMinutes = Math.max(0, Math.round((new Date(targetIso).getTime() - now) / 60_000));
  if (totalMinutes < 1) return i18n.t('time.soon');
  if (totalMinutes < 60) return i18n.t('time.minutes', { n: totalMinutes });
  const hours = Math.floor(totalMinutes / 60);
  if (hours < 24) return `${hours}h${String(totalMinutes % 60).padStart(2, '0')}`;
  return i18n.t('time.daysHours', { days: Math.floor(hours / 24), hours: hours % 24 });
}

export function formatTimeAgo(iso: string | null, now: number): string {
  if (!iso) return '';
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (minutes < 60) return i18n.t('time.minutesAgo', { n: minutes });
  return i18n.t('time.hoursAgo', { n: Math.floor(minutes / 60) });
}

export function countdownUrgency(targetIso: string | null, now: number): 'urgent' | 'soon' | 'later' {
  const minutes = targetIso ? (new Date(targetIso).getTime() - now) / 60_000 : Infinity;
  if (minutes <= 60) return 'urgent';
  if (minutes <= 6 * 60) return 'soon';
  return 'later';
}

const PRIORITY_CURRENCY = 'USD';

export function headlineEvents(news: NewsItem[], now: number, horizonMs: number, limit: number): NewsItem[] {
  return news
    .filter((item) => {
      if (item.kind !== 'event' || item.impact !== 'High' || !item.published_at) return false;
      const time = new Date(item.published_at).getTime();
      return time > now && time <= now + horizonMs;
    })
    .sort((a, b) => {
      const priority = Number(b.currency === PRIORITY_CURRENCY) - Number(a.currency === PRIORITY_CURRENCY);
      return priority || (a.published_at ?? '').localeCompare(b.published_at ?? '');
    })
    .slice(0, limit);
}

export function formatPreciseCountdown(targetIso: string | null, now: number): string {
  if (!targetIso) return '';
  const totalSeconds = Math.max(0, Math.floor((new Date(targetIso).getTime() - now) / 1000));
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) return `${days}n ${hours}h`;
  if (hours > 0) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
