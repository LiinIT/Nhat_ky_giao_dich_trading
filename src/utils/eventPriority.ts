import type { Bias, NewsItem } from '../types/news';
import { i18n } from '../i18n';

const INVERSE_INDICATORS = ['unemployment', 'jobless', 'claims'];
const DAY_MS = 86_400_000;
const WEEK_DAYS = 7;

export type PriorityBasis = 'actual' | 'ai' | 'crowd' | 'forecast';

export type CurrencyStrength = 'strong' | 'weak';

export interface EventPriority {
  strength: CurrencyStrength;
  currency: string;
  basis: PriorityBasis;
}

export function parseIndicatorValue(text: string | undefined): number | null {
  const match = String(text ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function isInverse(title: string): boolean {
  return INVERSE_INDICATORS.some((word) => title.toLowerCase().includes(word));
}

function strengthFromDeviation(title: string, value: number | null, baseline: number | null): CurrencyStrength | null {
  if (value === null || baseline === null || value === baseline) return null;
  return value > baseline !== isInverse(title) ? 'strong' : 'weak';
}

const STRENGTH_BY_BIAS: Record<Bias, CurrencyStrength | null> = { bullish: 'strong', bearish: 'weak', neutral: null };

export function eventPriority(event: NewsItem, includeAi: boolean): EventPriority | null {
  const currency = event.currency;
  if (!currency || currency === 'All') return null;
  const forecast = parseIndicatorValue(event.data.forecast);
  const previous = parseIndicatorValue(event.data.previous);

  const actual = parseIndicatorValue(event.data.actual);
  if (actual !== null) {
    const strength = strengthFromDeviation(event.title, actual, forecast ?? previous);
    return strength ? { strength, currency, basis: 'actual' } : null;
  }
  if (includeAi && event.ai_bias) {
    const strength = STRENGTH_BY_BIAS[event.ai_bias];
    return strength ? { strength, currency, basis: 'ai' } : null;
  }
  const strength = strengthFromDeviation(event.title, forecast, previous);
  return strength ? { strength, currency, basis: 'forecast' } : null;
}

export function startOfWeek(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const mondayOffset = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - mondayOffset);
  return start;
}

export interface CalendarDay {
  key: string;
  date: Date;
  events: NewsItem[];
}

export interface CalendarWeek {
  label: string;
  start: Date;
  days: CalendarDay[];
}

const WEEK_LABEL_KEYS = ['time.thisWeek', 'time.nextWeek'] as const;

export function groupCalendarWeeks(events: NewsItem[], now: Date): CalendarWeek[] {
  const firstWeek = startOfWeek(now);
  const weeks: CalendarWeek[] = WEEK_LABEL_KEYS.map((labelKey, index) => ({
    label: i18n.t(labelKey),
    start: new Date(firstWeek.getTime() + index * WEEK_DAYS * DAY_MS),
    days: [],
  }));
  const windowEnd = new Date(firstWeek.getTime() + WEEK_LABEL_KEYS.length * WEEK_DAYS * DAY_MS);

  const sorted = events
    .filter((event) => event.published_at && new Date(event.published_at) >= firstWeek && new Date(event.published_at) < windowEnd)
    .sort((a, b) => (a.published_at ?? '').localeCompare(b.published_at ?? ''));

  for (const event of sorted) {
    const time = new Date(event.published_at ?? 0);
    const week = weeks[Math.floor((startOfWeek(time).getTime() - firstWeek.getTime()) / (WEEK_DAYS * DAY_MS))];
    if (!week) continue;
    const key = time.toDateString();
    let day = week.days.find((item) => item.key === key);
    if (!day) {
      day = { key, date: new Date(time.getFullYear(), time.getMonth(), time.getDate()), events: [] };
      week.days.push(day);
    }
    day.events.push(event);
  }
  return weeks;
}

export const AWAITING_ACTUAL_WINDOW_MS = 45 * 60_000;

export function isAwaitingActual(event: NewsItem, now: number): boolean {
  if (event.data.actual || !event.published_at) return false;
  const releasedAgo = now - new Date(event.published_at).getTime();
  const hasNumbers = Boolean(event.data.forecast || event.data.previous);
  return hasNumbers && releasedAgo >= 0 && releasedAgo <= AWAITING_ACTUAL_WINDOW_MS;
}
