import type { MarketOutcome } from '../types/news';
import { parseIndicatorValue } from './eventPriority';
import { topOutcome } from './polymarketMatch';
import { i18n } from '../i18n';

export type ReleaseCategory = 'inflation' | 'employment' | 'unemployment' | 'growth' | 'rates' | 'other';
export type Move = 'up' | 'down' | 'flat';
export type Deviation = 'higher' | 'lower' | 'inline';

export interface ScenarioImpact {
  gold: Move;
  nasdaq: Move;
  note: string;
}

export interface ReleaseScenarios {
  category: ReleaseCategory;
  currency: string;
  isDirect: boolean;
  higher: ScenarioImpact;
  lower: ScenarioImpact;
}

const CATEGORY_PATTERNS: [ReleaseCategory, RegExp][] = [
  ['unemployment', /unemployment|jobless|claims/i],
  ['inflation', /cpi|pce|ppi|inflation/i],
  ['employment', /non-?farm|payroll|employment change|jobs added|adp/i],
  ['rates', /funds rate|fomc|rate decision|fed decision|bank rate|refinancing|cash rate|overnight rate|policy rate|interest rates|decision in/i],
  ['growth', /gdp|retail sales|ism|pmi|industrial production/i],
];

const CURRENCY_PATTERNS: [string, RegExp][] = [
  ['EUR', /ecb|euro/i],
  ['GBP', /bank of england|boe|uk /i],
  ['JPY', /bank of japan|boj|japan/i],
  ['CNY', /china/i],
  ['CAD', /bank of canada|canada/i],
  ['AUD', /rba|reserve bank of australia|australia/i],
  ['USD', /us |u\.s\.|fed|fomc|united states|core cpi|pce|non-?farm|jobs added/i],
];

const USD_MOVES_WHEN_HIGHER: Record<ReleaseCategory, Omit<ScenarioImpact, 'note'>> = {
  inflation: { gold: 'down', nasdaq: 'down' },
  employment: { gold: 'down', nasdaq: 'down' },
  unemployment: { gold: 'up', nasdaq: 'up' },
  growth: { gold: 'down', nasdaq: 'up' },
  rates: { gold: 'down', nasdaq: 'down' },
  other: { gold: 'down', nasdaq: 'flat' },
};

const invert = (move: Move): Move => {
  if (move === 'up') return 'down';
  return move === 'down' ? 'up' : 'flat';
};

export function classifyRelease(title: string): ReleaseCategory {
  return CATEGORY_PATTERNS.find(([, pattern]) => pattern.test(title))?.[0] ?? 'other';
}

export function inferCurrency(title: string, fallback: string | null | undefined): string {
  if (fallback && fallback !== 'All') return fallback;
  return CURRENCY_PATTERNS.find(([, pattern]) => pattern.test(` ${title} `))?.[0] ?? 'USD';
}

export function releaseScenarios(title: string, currency: string | null | undefined): ReleaseScenarios {
  const category = classifyRelease(title);
  const resolvedCurrency = inferCurrency(title, currency);
  if (resolvedCurrency === 'USD') {
    const higher = { ...USD_MOVES_WHEN_HIGHER[category], note: i18n.t(`releaseNotes.${category}`) };
    return {
      category,
      currency: resolvedCurrency,
      isDirect: true,
      higher,
      lower: { gold: invert(higher.gold), nasdaq: invert(higher.nasdaq), note: i18n.t('releaseNotes.inverse') },
    };
  }
  const strengthensWhenHigher = category !== 'unemployment';
  const goldWhenHigher: Move = strengthensWhenHigher ? 'up' : 'down';
  return {
    category,
    currency: resolvedCurrency,
    isDirect: false,
    higher: { gold: goldWhenHigher, nasdaq: 'flat', note: i18n.t(strengthensWhenHigher ? 'releaseNotes.indirectStrong' : 'releaseNotes.indirectWeak', { currency: resolvedCurrency }) },
    lower: { gold: invert(goldWhenHigher), nasdaq: 'flat', note: i18n.t('releaseNotes.indirectInverse') },
  };
}

const PLAIN_NUMBER = /^[-+]?\$?\d+([.,]\d+)?\s*[%KMBT]?$/i;
const RATE_HIKE = /increase|hike|raise/i;
const RATE_CUT = /decrease|cut|lower/i;
const RATE_HOLD = /no change|hold|unchanged/i;

function rateDirection(label: string): number | null {
  if (RATE_HIKE.test(label)) return 1;
  if (RATE_CUT.test(label)) return -1;
  return RATE_HOLD.test(label) ? 0 : null;
}

export function rawDeviation(params: {
  category: ReleaseCategory;
  forecast: string | undefined;
  previous: string | undefined;
  actual: string | undefined;
  outcomes: MarketOutcome[];
}): { deviation: Deviation; basis: 'actual' | 'crowd' } | null {
  const forecast = parseIndicatorValue(params.forecast);
  const compare = (value: number): Deviation => {
    if (forecast === null || value === forecast) return 'inline';
    return value > forecast ? 'higher' : 'lower';
  };
  const actual = parseIndicatorValue(params.actual);
  if (actual !== null && forecast !== null) return { deviation: compare(actual), basis: 'actual' };

  const top = topOutcome(params.outcomes);
  if (!top) return null;
  if (params.category === 'rates') {
    const previous = parseIndicatorValue(params.previous);
    const expectedChange = forecast !== null && previous !== null ? Math.sign(forecast - previous) : null;
    const crowdChange = rateDirection(top.label);
    if (crowdChange === null || expectedChange === null) return null;
    if (crowdChange === expectedChange) return { deviation: 'inline', basis: 'crowd' };
    return { deviation: crowdChange > expectedChange ? 'higher' : 'lower', basis: 'crowd' };
  }
  if (!PLAIN_NUMBER.test(top.label.trim()) || forecast === null) return null;
  const topValue = parseIndicatorValue(top.label);
  return topValue === null ? null : { deviation: compare(topValue), basis: 'crowd' };
}
