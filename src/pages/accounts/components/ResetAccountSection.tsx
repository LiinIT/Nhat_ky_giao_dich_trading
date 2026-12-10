import { useState } from 'react';
import type { TradingAccount } from '../../../types/account';
import { useResetAccount } from '../../../hooks/useAccounts';
import { i18n } from '../../../i18n';

interface ResetAccountSectionProps {
  account: TradingAccount;
  onDone: () => void;
}

export function ResetAccountSection({ account, onDone }: ResetAccountSectionProps) {
  const resetAccount = useResetAccount();
  const [isConfirming, setIsConfirming] = useState(false);
  const [typedName, setTypedName] = useState('');
  const isNameMatched = typedName.trim() === account.name.trim();

  if (!isConfirming) {
    return (
      <button type="button" className="btn-ghost col-span-2 justify-self-start text-loss" onClick={() => setIsConfirming(true)}>
        {i18n.t('accounts.resetAccountData')}
      </button>
    );
  }

  return (
    <div className="col-span-2 space-y-2 rounded-2xl bg-loss/10 p-3 text-sm">
      <p className="text-loss">{i18n.t('accounts.resetAccountWarning')}</p>
      <label className="block text-xs text-muted" htmlFor="reset-account-name">
        {i18n.t('accounts.typeAccountNameToConfirm', { name: account.name })}
      </label>
      <input id="reset-account-name" className="input" value={typedName} onChange={(e) => setTypedName(e.target.value)} autoComplete="off" />
      {resetAccount.error && <p className="text-xs text-loss">{resetAccount.error.message}</p>}
      <div className="flex gap-2">
        <button type="button" className="btn-ghost" onClick={() => setIsConfirming(false)}>{i18n.t('accounts.cancel')}</button>
        <button
          type="button"
          className="btn-danger"
          disabled={!isNameMatched || resetAccount.isPending}
          onClick={() => resetAccount.mutate(account.id, { onSuccess: onDone })}
        >
          {i18n.t('accounts.confirmResetAccount')}
        </button>
      </div>
    </div>
  );
}
