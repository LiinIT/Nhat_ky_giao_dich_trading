import type { MarketOutcome } from '../types/news';
import { parseIndicatorValue } from './eventPriority';

const RANGE_PREFIX = /^[≤≥<>]/;

export function isOutcomeMatchingForecast(outcome: MarketOutcome, forecast: string | undefined): boolean {
  const forecastValue = parseIndicatorValue(forecast);
  if (forecastValue === null || RANGE_PREFIX.test(outcome.label.trim()) || / to /i.test(outcome.label)) return false;
  return parseIndicatorValue(outcome.label) === forecastValue;
}

export function topOutcome(outcomes: MarketOutcome[]): MarketOutcome | null {
  return outcomes.reduce<MarketOutcome | null>((best, outcome) => (!best || outcome.probability > best.probability ? outcome : best), null);
}

export function consensusAgreement(outcomes: MarketOutcome[], forecast: string | undefined): 'agree' | 'disagree' | 'unknown' {
  const top = topOutcome(outcomes);
  if (!top || parseIndicatorValue(forecast) === null || parseIndicatorValue(top.label) === null) return 'unknown';
  return isOutcomeMatchingForecast(top, forecast) ? 'agree' : 'disagree';
}

export type MarketLean = 'stronger' | 'weaker' | 'inline';

const INVERSE_INDICATORS = ['unemployment', 'jobless', 'claims'];
const PLAIN_NUMBER = /^[-+]?\$?\d+([.,]\d+)?\s*[%KMBT]?$/i;

export interface MarketLeanInput {
  eventTitle: string;
  forecast: string | undefined;
  actual: string | undefined;
  outcomes: MarketOutcome[];
}

export function marketLean({ eventTitle, forecast, actual, outcomes }: MarketLeanInput): { lean: MarketLean; basis: 'actual' | 'crowd' | null } {
  const forecastValue = parseIndicatorValue(forecast);
  if (forecastValue === null) return { lean: 'inline', basis: null };
  const isInverse = INVERSE_INDICATORS.some((word) => eventTitle.toLowerCase().includes(word));
  const compare = (value: number): MarketLean => {
    if (value === forecastValue) return 'inline';
    return value > forecastValue !== isInverse ? 'stronger' : 'weaker';
  };

  const actualValue = parseIndicatorValue(actual);
  if (actualValue !== null) return { lean: compare(actualValue), basis: 'actual' };

  const top = topOutcome(outcomes);
  if (!top || !PLAIN_NUMBER.test(top.label.trim())) return { lean: 'inline', basis: null };
  const topValue = parseIndicatorValue(top.label);
  return topValue === null ? { lean: 'inline', basis: null } : { lean: compare(topValue), basis: 'crowd' };
}

/** Giữ `limit` lựa chọn có xác suất cao nhất, vẫn theo thứ tự gốc (thường là thang giá trị tăng dần). */
export function mostLikelyOutcomes(outcomes: MarketOutcome[], limit: number): MarketOutcome[] {
  if (outcomes.length <= limit) return outcomes;
  const kept = new Set([...outcomes].sort((a, b) => b.probability - a.probability).slice(0, limit));
  return outcomes.filter((outcome) => kept.has(outcome));
}

export const RELEASED_MARKET_TTL_MS = 30 * 60_000;

/** Tin đã ra quá 30 phút thì không còn gì để cược. */
export function isReleaseExpired(releasedAt: string | null | undefined, now: number): boolean {
  if (!releasedAt) return false;
  return now - new Date(releasedAt).getTime() > RELEASED_MARKET_TTL_MS;
}
