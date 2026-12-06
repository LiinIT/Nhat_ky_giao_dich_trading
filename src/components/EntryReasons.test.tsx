import { describe, expect, it } from 'vitest';
import { groupFactorsByMethod } from './EntryReasons';

describe('groupFactorsByMethod', () => {
  it('groups factors by methodology preserving order', () => {
    expect(groupFactorsByMethod(['Order Block', 'Silver Bullet', 'Liquidity sweep', 'Setup riêng'])).toEqual([
      ['SMC', ['Order Block', 'Liquidity sweep']],
      ['ICT', ['Silver Bullet']],
      ['Của bạn', ['Setup riêng']],
    ]);
  });
});
