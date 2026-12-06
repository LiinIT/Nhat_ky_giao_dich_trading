import { describe, expect, it } from 'vitest';
import { classifyRelease, inferCurrency, rawDeviation, releaseScenarios } from './releaseImpact';

describe('releaseScenarios', () => {
  it('maps US inflation surprises to gold and Nasdaq', () => {
    const scenarios = releaseScenarios('CPI m/m', 'USD');
    expect(scenarios.category).toBe('inflation');
    expect(scenarios.higher).toMatchObject({ gold: 'down', nasdaq: 'down' });
    expect(scenarios.lower).toMatchObject({ gold: 'up', nasdaq: 'up' });
  });

  it('inverts unemployment and splits growth', () => {
    expect(releaseScenarios('Unemployment Rate', 'USD').higher).toMatchObject({ gold: 'up', nasdaq: 'up' });
    expect(releaseScenarios('Advance GDP q/q', 'USD').higher).toMatchObject({ gold: 'down', nasdaq: 'up' });
  });

  it('treats non-USD releases as indirect', () => {
    const scenarios = releaseScenarios('ECB Interest Rates: December 2026', null);
    expect(scenarios).toMatchObject({ currency: 'EUR', isDirect: false });
    expect(scenarios.higher.gold).toBe('up');
    expect(scenarios.higher.nasdaq).toBe('flat');
  });

  it('classifies and infers from market titles', () => {
    expect(classifyRelease('Fed Decision in December?')).toBe('rates');
    expect(inferCurrency('Fed Decision in December?', null)).toBe('USD');
    expect(inferCurrency('November Inflation China - Annual', null)).toBe('CNY');
  });
});

describe('rawDeviation', () => {
  const brackets = (top: string) => [{ label: '0.2%', probability: 0.2 }, { label: top, probability: 0.6 }];

  it('uses actual when released, otherwise the crowd favourite', () => {
    expect(rawDeviation({ category: 'inflation', forecast: '0.2%', previous: '0.1%', actual: '0.4%', outcomes: [] })).toEqual({ deviation: 'higher', basis: 'actual' });
    expect(rawDeviation({ category: 'inflation', forecast: '0.4%', previous: '0.1%', actual: undefined, outcomes: brackets('0.3%') })).toEqual({ deviation: 'lower', basis: 'crowd' });
  });

  it('reads rate-decision outcomes relative to the expected move', () => {
    const outcomes = [{ label: '25 bps increase', probability: 0.9 }];
    expect(rawDeviation({ category: 'rates', forecast: '4.50%', previous: '4.25%', actual: undefined, outcomes })).toEqual({ deviation: 'inline', basis: 'crowd' });
    expect(rawDeviation({ category: 'rates', forecast: '4.25%', previous: '4.25%', actual: undefined, outcomes })).toEqual({ deviation: 'higher', basis: 'crowd' });
  });

  it('returns null when nothing comparable', () => {
    expect(rawDeviation({ category: 'inflation', forecast: undefined, previous: undefined, actual: undefined, outcomes: [] })).toBeNull();
  });
});
