import { useCallback } from 'react';
import { useAccounts } from './useAccounts';
import { useRiskLimits } from './useProfile';

export function useAmountPerR(): (accountId: string) => number | null {
  const { data: accounts = [] } = useAccounts();
  const { amountPerR } = useRiskLimits();
  return useCallback(
    (accountId: string) => accounts.find((account) => account.id === accountId)?.amount_per_r ?? amountPerR ?? null,
    [accounts, amountPerR],
  );
}
