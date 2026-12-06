import { describe, expect, it } from 'vitest';
import { consensusAgreement, isOutcomeMatchingForecast, topOutcome } from './polymarketMatch';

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
