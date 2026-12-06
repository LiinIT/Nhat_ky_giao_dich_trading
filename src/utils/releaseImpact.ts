import type { MarketOutcome } from '../types/news';
import { parseIndicatorValue } from './eventPriority';
import { topOutcome } from './polymarketMatch';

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

const USD_IMPACT_WHEN_HIGHER: Record<ReleaseCategory, ScenarioImpact> = {
  inflation: { gold: 'down', nasdaq: 'down', note: 'Lạm phát cao → kỳ vọng lãi suất cao hơn, USD và lợi suất tăng' },
  employment: { gold: 'down', nasdaq: 'down', note: 'Thị trường lao động mạnh → Fed khó cắt lãi, USD tăng' },
  unemployment: { gold: 'up', nasdaq: 'up', note: 'Thất nghiệp tăng → kỳ vọng Fed nới lỏng, USD yếu' },
  growth: { gold: 'down', nasdaq: 'up', note: 'Kinh tế mạnh → USD tăng, cổ phiếu được hỗ trợ' },
  rates: { gold: 'down', nasdaq: 'down', note: 'Lãi suất cao hơn dự kiến → USD tăng, tài sản rủi ro chịu áp lực' },
  other: { gold: 'down', nasdaq: 'flat', note: 'Số liệu tốt → USD thường mạnh lên' },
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
    const higher = USD_IMPACT_WHEN_HIGHER[category];
    return {
      category,
      currency: resolvedCurrency,
      isDirect: true,
      higher,
      lower: { gold: invert(higher.gold), nasdaq: invert(higher.nasdaq), note: 'Ngược lại kịch bản cao hơn kỳ vọng' },
    };
  }
  const strengthensWhenHigher = category !== 'unemployment';
  const goldWhenHigher: Move = strengthensWhenHigher ? 'up' : 'down';
  return {
    category,
    currency: resolvedCurrency,
    isDirect: false,
    higher: { gold: goldWhenHigher, nasdaq: 'flat', note: `${resolvedCurrency} ${strengthensWhenHigher ? 'mạnh' : 'yếu'} → USD tương đối ${strengthensWhenHigher ? 'yếu' : 'mạnh'} (tác động gián tiếp)` },
    lower: { gold: invert(goldWhenHigher), nasdaq: 'flat', note: 'Ngược lại (tác động gián tiếp)' },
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
