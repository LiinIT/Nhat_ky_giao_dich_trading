import { describe, expect, it } from 'vitest';
import { consensusAgreement, isOutcomeMatchingForecast, isReleaseExpired, marketLean, mostLikelyOutcomes, topOutcome } from './polymarketMatch';

const outcomes = [
  { label: '≤0.1%', probability: 0.05 },
  { label: '0.2%', probability: 0.3 },
  { label: '0.3%', probability: 0.45 },
  { label: '≥0.5%', probability: 0.2 },
];

describe('polymarketMatch', () => {
  it('matches exact bracket labels to the forecast, never open ranges', () => {
    expect(isOutcomeMatchingForecast(outcomes[2], '0.3%')).toBe(true);
    expect(isOutcomeMatchingForecast({ label: '≥0.3%', probability: 1 }, '0.3%')).toBe(false);
    expect(isOutcomeMatchingForecast({ label: '0.5% to 0.6%', probability: 1 }, '0.5%')).toBe(false);
  });

  it('finds the most likely outcome', () => {
    expect(topOutcome(outcomes)?.label).toBe('0.3%');
    expect(topOutcome([])).toBeNull();
  });

  it('reports whether the crowd agrees with the consensus forecast', () => {
    expect(consensusAgreement(outcomes, '0.3%')).toBe('agree');
    expect(consensusAgreement(outcomes, '0.2%')).toBe('disagree');
    expect(consensusAgreement([{ label: 'No change', probability: 0.9 }], '4.25%')).toBe('unknown');
  });
});

describe('marketLean', () => {
  const brackets = (top: string) => [{ label: '0.2%', probability: 0.2 }, { label: top, probability: 0.6 }];

  it('uses the crowd favourite before release', () => {
    expect(marketLean({ eventTitle: 'CPI m/m', forecast: '0.2%', actual: undefined, outcomes: brackets('0.3%') })).toEqual({ lean: 'stronger', basis: 'crowd' });
    expect(marketLean({ eventTitle: 'CPI m/m', forecast: '0.4%', actual: undefined, outcomes: brackets('0.3%') })).toEqual({ lean: 'weaker', basis: 'crowd' });
    expect(marketLean({ eventTitle: 'CPI m/m', forecast: '0.3%', actual: undefined, outcomes: brackets('0.3%') }).lean).toBe('inline');
  });

  it('switches to the actual value once released and inverts unemployment', () => {
    expect(marketLean({ eventTitle: 'Unemployment Rate', forecast: '4.1%', actual: '4.3%', outcomes: [] })).toEqual({ lean: 'weaker', basis: 'actual' });
  });

  it('stays neutral for non-numeric outcomes or ranges', () => {
    expect(marketLean({ eventTitle: 'Federal Funds Rate', forecast: '4.25%', actual: undefined, outcomes: [{ label: '25 bps increase', probability: 0.9 }] }).lean).toBe('inline');
    expect(marketLean({ eventTitle: 'CPI y/y', forecast: '3%', actual: undefined, outcomes: [{ label: '≥3.5%', probability: 0.9 }] }).basis).toBeNull();
  });
});

describe('mostLikelyOutcomes', () => {
  it('keeps the most likely outcomes in their original order', () => {
    expect(mostLikelyOutcomes(outcomes, 3).map((outcome) => outcome.label)).toEqual(['0.2%', '0.3%', '≥0.5%']);
  });

  it('returns everything when there are few outcomes', () => {
    expect(mostLikelyOutcomes(outcomes, 4)).toBe(outcomes);
  });
});

describe('isReleaseExpired', () => {
  const releasedAt = '2026-12-08T13:30:00Z';
  const at = (iso: string) => new Date(iso).getTime();

  it('keeps a release for 30 minutes, then hides it', () => {
    expect(isReleaseExpired(releasedAt, at('2026-12-08T13:00:00Z'))).toBe(false);
    expect(isReleaseExpired(releasedAt, at('2026-12-08T14:00:00Z'))).toBe(false);
    expect(isReleaseExpired(releasedAt, at('2026-12-08T14:01:00Z'))).toBe(true);
  });

  it('keeps markets without a time', () => {
    expect(isReleaseExpired(null, at('2026-12-08T14:01:00Z'))).toBe(false);
  });
});
