import { describe, expect, it } from 'vitest';
import { ENTRY_FACTOR_GROUPS, methodologyOf } from './entryFactorGroups';

describe('entry factor catalog', () => {
  it('maps factors to their methodology case-insensitively', () => {
    expect(methodologyOf('Order Block')).toBe('SMC');
    expect(methodologyOf('order block')).toBe('SMC');
    expect(methodologyOf('Silver Bullet')).toBe('ICT');
    expect(methodologyOf('Pin bar')).toBe('Price Action');
    expect(methodologyOf('Asian range')).toBe('PO3 / AMD');
    expect(methodologyOf('Setup riêng của tôi')).toBe('Của bạn');
    expect(methodologyOf('CISD (change in state of delivery)')).toBe('ICT');
    expect(methodologyOf('Volume Profile POC')).toBe('Volume & Order flow');
    expect(methodologyOf('Gartley')).toBe('Harmonic & Elliott');
  });

  it('has no duplicated factor names across groups', () => {
    const all = ENTRY_FACTOR_GROUPS.flatMap((group) => group.factors.map((factor) => factor.toLowerCase()));
    expect(new Set(all).size).toBe(all.length);
  });
});
