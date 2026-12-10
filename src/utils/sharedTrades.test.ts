import { describe, expect, it } from 'vitest';
import { personLabel, sharedToTrade, USERNAME_PATTERN } from './sharedTrades';
import { makeTrade } from '../test/tradeFactory';

describe('sharedTrades', () => {
  it('fills private fields with nulls so stats utilities work', () => {
    const { pnl: _pnl, account_id: _account, ...shared } = makeTrade({ rr_achieved: 2, note: 'Chờ retest' });
    const trade = sharedToTrade(shared);
    expect(trade).toMatchObject({ pnl: null, account_id: null, note: 'Chờ retest', rr_achieved: 2 });
  });

  it('labels people by display name then username', () => {
    expect(personLabel({ display_name: 'Khánh', username: 'liin' })).toBe('Khánh');
    expect(personLabel({ display_name: null, username: 'liin' })).toBe('@liin');
  });

  it('validates usernames', () => {
    expect(USERNAME_PATTERN.test('liin_trader')).toBe(true);
    expect(USERNAME_PATTERN.test('Li')).toBe(false);
    expect(USERNAME_PATTERN.test('có dấu')).toBe(false);
  });
});
