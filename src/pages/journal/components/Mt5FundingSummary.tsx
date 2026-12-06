import { Landmark } from 'lucide-react';
import type { TradingAccount } from '../../../types/account';
import type { AccountFundingPlan, Mt5BalanceInfo } from '../../../utils/mt5Report';
import { formatSignedMoney } from '../../../utils/format';
import { i18n } from '../../../i18n';

const RECONCILE_TOLERANCE = 1;

interface Mt5FundingSummaryProps {
  info: Mt5BalanceInfo;
  plan: AccountFundingPlan;
  tradesPnl: number;
  account: TradingAccount | undefined;
  isSyncEnabled: boolean;
  onSyncChange: (enabled: boolean) => void;
  isOverwrite: boolean;
  onOverwriteChange: (overwrite: boolean) => void;
}

export function Mt5FundingSummary({
  info,
  plan,
  tradesPnl,
  account,
  isSyncEnabled,
  onSyncChange,
  isOverwrite,
  onOverwriteChange,
}: Mt5FundingSummaryProps) {
  const currency = account?.currency ?? 'USD';
  const money = (value: number | null) => (value === null ? '—' : formatSignedMoney(value, currency).replace(/^\+/, ''));
  const deposits = plan.transfers.filter((transfer) => transfer.type === 'deposit').reduce((sum, transfer) => sum + transfer.amount, 0);
  const withdrawals = plan.transfers.filter((transfer) => transfer.type === 'withdraw').reduce((sum, transfer) => sum + transfer.amount, 0);
  const expectedEnding = plan.initialBalance + deposits - withdrawals + tradesPnl;
  const difference = info.endingBalance === null ? null : info.endingBalance - expectedEnding;
  const isReconciled = difference !== null && Math.abs(difference) <= RECONCILE_TOLERANCE;
  const hasDifferentInitial = account !== undefined && account.initial_balance > 0 && Math.abs(account.initial_balance - plan.initialBalance) > RECONCILE_TOLERANCE;

  return (
    <div className="space-y-2 rounded-2xl border border-border/70 p-3">
      <p className="flex items-center gap-2 text-xs font-semibold">
        <Landmark className="h-4 w-4 text-accent" /> {i18n.t('journal.capitalReadFromReport')}
      </p>
      <div className="grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
        {[
          [i18n.t('journal.initialCapital'), money(plan.initialBalance)],
          [i18n.t('journal.deposits'), money(deposits)],
          [i18n.t('journal.withdrawals'), money(withdrawals)],
          [i18n.t('journal.endingBalance'), money(info.endingBalance)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-surface-2/60 p-2">
            <p className="text-[10px] text-muted">{label}</p>
            <p className="font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>
      {difference !== null && (
        <p className={`text-[11px] ${isReconciled ? 'text-profit' : 'text-warn'}`}>
          {isReconciled
            ? i18n.t('journal.matchesEndingBalanceReport')
            : i18n.t('journal.offFromEndingBalance', { currency: formatSignedMoney(difference, currency) })}
        </p>
      )}
      <label className="flex items-center gap-2 text-xs">
        <input type="checkbox" className="checkbox" checked={isSyncEnabled} onChange={(e) => onSyncChange(e.target.checked)} />
        {i18n.t('journal.updateInitialCapitalDeposits')}
      </label>
      {isSyncEnabled && hasDifferentInitial && (
        <label className="flex items-center gap-2 pl-6 text-xs text-warn">
          <input type="checkbox" className="checkbox" checked={isOverwrite} onChange={(e) => onOverwriteChange(e.target.checked)} />
          {i18n.t('journal.accountCurrentlyRecordsCapital', { initialBalance: money(account?.initial_balance ?? 0), initialBalance2: money(plan.initialBalance) })}
        </label>
      )}
    </div>
  );
}
