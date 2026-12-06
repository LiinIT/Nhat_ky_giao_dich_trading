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
