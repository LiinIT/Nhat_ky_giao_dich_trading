import { useForm } from 'react-hook-form';
import { X } from 'lucide-react';
import type { TransactionType } from '../../../types/account';
import { useAccounts, useCreateTransaction, useDeleteTransaction, useTransactions } from '../../../hooks/useAccounts';
import { Card } from '../../../components/Card';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { formatDate, formatNumber } from '../../../utils/format';
import { parseDecimal } from '../../../utils/number';
import { i18n } from '../../../i18n';

interface FormValues {
  account_id: string;
  type: TransactionType;
  amount: string;
  occurred_at: string;
  note: string;
}

const VISIBLE_TRANSACTIONS = 20;
const TYPE_OPTIONS = [
  { value: 'deposit', label: i18n.t('accounts.deposit') },
  { value: 'withdraw', label: i18n.t('accounts.withdrawal') },
];

export function TransactionsCard() {
  const { data: accounts = [] } = useAccounts();
  const { data: transactions = [], isLoading, error, refetch } = useTransactions();
  const createTransaction = useCreateTransaction();
  const deleteTransaction = useDeleteTransaction();
  const { register, control, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: { account_id: '', type: 'deposit', amount: '', occurred_at: new Date().toLocaleDateString('en-CA'), note: '' },
  });
  const accountNameById = new Map(accounts.map((account) => [account.id, account.name]));

  const onSubmit = handleSubmit((values) => {
    const amount = parseDecimal(values.amount);
    if (!values.account_id || !amount || amount <= 0) return;
    createTransaction.mutate(
      { account_id: values.account_id, type: values.type, amount, occurred_at: values.occurred_at, note: values.note.trim() || null },
      { onSuccess: () => reset({ ...values, amount: '', note: '' }) },
    );
  });

  return (
    <Card title={i18n.t('accounts.depositsWithdrawals')}>
      {accounts.length === 0 ? (
        <EmptyState message={i18n.t('accounts.createAccountBeforeRecording')} />
      ) : (
        <form onSubmit={onSubmit} className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-6">
          <div className="md:col-span-2">
            <ControlledCombobox
              control={control}
              name="account_id"
              options={accounts.map((account) => ({ value: account.id, label: account.name }))}
              placeholder={i18n.t('accounts.account2')}
              rules={{ required: i18n.t('accounts.chooseAccount') }}
            />
          </div>
          <ControlledCombobox control={control} name="type" options={TYPE_OPTIONS} allowClear={false} />
          <input className="input" inputMode="decimal" placeholder={i18n.t('accounts.amount')} {...register('amount', { required: true })} />
          <input type="date" className="input" {...register('occurred_at', { required: true })} />
          <button className="btn-primary" disabled={createTransaction.isPending}>Ghi</button>
          <input className="input col-span-full" placeholder={i18n.t('accounts.noteOptional')} {...register('note')} />
        </form>
      )}
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      <ul className="divide-y divide-border/60 text-sm">
        {transactions.slice(0, VISIBLE_TRANSACTIONS).map((tx) => (
          <li key={tx.id} className="group flex items-center gap-3 py-2">
            <span className="w-24 text-muted">{formatDate(tx.occurred_at)}</span>
            <span className="flex-1 truncate">{accountNameById.get(tx.account_id) ?? '—'}{tx.note && <span className="text-muted"> · {tx.note}</span>}</span>
            <span className={tx.type === 'deposit' ? 'text-profit' : 'text-loss'}>
              {tx.type === 'deposit' ? '+' : '-'}{formatNumber(tx.amount)}
            </span>
            <button className="text-xs text-muted opacity-0 hover:text-loss group-hover:opacity-100" onClick={() => deleteTransaction.mutate(tx.id)} aria-label={i18n.t('accounts.delete')}>
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
