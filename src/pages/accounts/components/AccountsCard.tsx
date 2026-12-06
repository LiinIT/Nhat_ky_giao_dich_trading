import { Plus } from 'lucide-react';
import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import type { TradingAccount } from '../../../types/account';
import { useAccounts, useTransactions } from '../../../hooks/useAccounts';
import { useAllTrades } from '../../../hooks/useTrades';
import { Card } from '../../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { AccountRow } from './AccountRow';
import { AccountFormModal } from './AccountFormModal';
import { i18n } from '../../../i18n';

type FormState = { isOpen: false } | { isOpen: true; account: TradingAccount | null };

export function AccountsCard() {
  const { data: accounts = [], isLoading, error, refetch } = useAccounts();
  const { data: transactions = [] } = useTransactions();
  const { data: trades = [] } = useAllTrades();
  const [form, setForm] = useState<FormState>({ isOpen: false });

  return (
    <Card
      title={i18n.t('accounts.tradingAccounts')}
      actions={<button className="btn-primary px-2 py-1 text-xs" onClick={() => setForm({ isOpen: true, account: null })}><Plus className="h-3.5 w-3.5" /> {i18n.t('accounts.account')}</button>}
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && !accounts.length && (
        <EmptyState message={i18n.t('accounts.noAccountsYetCreate')} />
      )}
      {accounts.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr className="border-b border-border">
                <th className="py-2 pr-3 font-medium">{i18n.t('accounts.name')}</th>
                <th className="py-2 pr-3 font-medium">{i18n.t('accounts.market')}</th>
                <th className="py-2 pr-3 text-right font-medium">{i18n.t('accounts.initialCapital')}</th>
                <th className="py-2 pr-3 text-right font-medium">{i18n.t('accounts.depositsWithdrawals')}</th>
                <th className="py-2 pr-3 text-right font-medium">PnL</th>
                <th className="py-2 pr-3 text-right font-medium">{i18n.t('accounts.balance')}</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <AccountRow
                  key={account.id}
                  account={account}
                  transactions={transactions}
                  trades={trades}
                  onEdit={() => setForm({ isOpen: true, account })}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <AnimatePresence>
        {form.isOpen && <AccountFormModal account={form.account} onClose={() => setForm({ isOpen: false })} />}
      </AnimatePresence>
    </Card>
  );
}
