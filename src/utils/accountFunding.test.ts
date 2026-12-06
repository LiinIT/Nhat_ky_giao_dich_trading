import { describe, expect, it } from 'vitest';
import { fundingChanges } from './accountFunding';

const plan = {
  initialBalance: 100000,
  transfers: [
    { occurredAt: '2026-12-02', type: 'withdraw' as const, amount: 500, note: 'Withdrawal' },
    { occurredAt: '2026-12-05', type: 'deposit' as const, amount: 1000, note: 'Deposit' },
  ],
};

describe('fundingChanges', () => {
  it('fills an empty initial balance and adds unknown transfers', () => {
    const changes = fundingChanges({ id: 'acc', initial_balance: 0 }, [], plan, false);
    expect(changes.initialBalance).toBe(100000);
    expect(changes.newTransfers).toHaveLength(2);
  });

  it('keeps an existing initial balance unless overwrite is requested', () => {
    expect(fundingChanges({ id: 'acc', initial_balance: 50000 }, [], plan, false).initialBalance).toBeNull();
    expect(fundingChanges({ id: 'acc', initial_balance: 50000 }, [], plan, true).initialBalance).toBe(100000);
  });

  it('skips transfers already recorded for the same account, type, amount and date', () => {
    const changes = fundingChanges(
      { id: 'acc', initial_balance: 100000 },
      [{ account_id: 'acc', type: 'withdraw', amount: 500, occurred_at: '2026-12-02' }],
      plan,
      false,
    );
    expect(changes.newTransfers.map((transfer) => transfer.amount)).toEqual([1000]);
    expect(changes.skippedTransfers).toBe(1);
  });
});
