import type { AccountTransaction, AccountTransactionInput, TradingAccount } from '../types/account';
import type { AccountFundingPlan } from './mt5Report';

const CENT = 0.005;

export interface FundingChanges {
  initialBalance: number | null;
  newTransfers: AccountTransactionInput[];
  skippedTransfers: number;
}

export function fundingChanges(
  account: Pick<TradingAccount, 'id' | 'initial_balance'>,
  existing: Pick<AccountTransaction, 'account_id' | 'type' | 'amount' | 'occurred_at'>[],
  plan: AccountFundingPlan,
  overwriteInitial: boolean,
): FundingChanges {
  const shouldSetInitial =
    plan.initialBalance > 0 && Math.abs(account.initial_balance - plan.initialBalance) > CENT && (account.initial_balance === 0 || overwriteInitial);
  const isKnown = (transfer: AccountFundingPlan['transfers'][number]) =>
    existing.some(
      (item) =>
        item.account_id === account.id &&
        item.type === transfer.type &&
        Math.abs(item.amount - transfer.amount) < CENT &&
        item.occurred_at.slice(0, 10) === transfer.occurredAt,
    );
  const fresh = plan.transfers.filter((transfer) => !isKnown(transfer));
  return {
    initialBalance: shouldSetInitial ? plan.initialBalance : null,
    newTransfers: fresh.map((transfer) => ({
      account_id: account.id,
      type: transfer.type,
      amount: transfer.amount,
      occurred_at: transfer.occurredAt,
      note: transfer.note,
    })),
    skippedTransfers: plan.transfers.length - fresh.length,
  };
}
