import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { TradingAccount } from '../../../types/account';
import { Modal } from '../../../components/Modal';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { useDeleteAccount, useSaveAccount } from '../../../hooks/useAccounts';
import { MARKET_TYPES } from '../../../constants/options';
import { marketTypeLabel } from '../../../i18n/labels';
import { parseDecimal } from '../../../utils/number';
import { i18n } from '../../../i18n';
import { ResetAccountSection } from './ResetAccountSection';

interface FormValues {
  name: string;
  broker: string;
  market_type: string;
  currency: string;
  initial_balance: string;
  amount_per_r: string;
  is_active: boolean;
}

interface AccountFormModalProps {
  account: TradingAccount | null;
  onClose: () => void;
}

export function AccountFormModal({ account, onClose }: AccountFormModalProps) {
  const saveAccount = useSaveAccount();
  const deleteAccount = useDeleteAccount();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const { register, control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      name: account?.name ?? '',
      broker: account?.broker ?? '',
      market_type: account?.market_type ?? MARKET_TYPES[0],
      currency: account?.currency ?? 'USD',
      initial_balance: String(account?.initial_balance ?? 0),
      amount_per_r: account?.amount_per_r ? String(account.amount_per_r) : '',
      is_active: account?.is_active ?? true,
    },
  });

  const onSubmit = handleSubmit((values) => {
    const parsedAmountPerR = parseDecimal(values.amount_per_r);
    const amountPerR = parsedAmountPerR && parsedAmountPerR > 0 ? parsedAmountPerR : null;
    const isAmountPerRChanged = amountPerR !== (account?.amount_per_r ?? null);
    saveAccount.mutate(
      {
        id: account?.id,
        input: {
          name: values.name.trim(),
          broker: values.broker.trim() || null,
          market_type: values.market_type,
          currency: values.currency.trim().toUpperCase(),
          initial_balance: parseDecimal(values.initial_balance) ?? 0,
          is_active: values.is_active,
          ...(isAmountPerRChanged && { amount_per_r: amountPerR }),
        },
      },
      { onSuccess: onClose },
    );
  });

  const handleDelete = () => account && deleteAccount.mutate(account.id, { onSuccess: onClose });
  const mutationError = saveAccount.error ?? deleteAccount.error;

  return (
    <Modal
      title={account ? i18n.t('accounts.editAccount') : i18n.t('accounts.newAccount')}
      onClose={onClose}
      footer={
        <>
          {account && !isConfirmingDelete && (
            <button className="btn-danger mr-auto" onClick={() => setIsConfirmingDelete(true)}>{i18n.t('accounts.delete')}</button>
          )}
          {isConfirmingDelete && (
            <button className="btn-danger mr-auto" onClick={handleDelete} disabled={deleteAccount.isPending}>
              {i18n.t('accounts.confirmDeleteTradesWill')}
            </button>
          )}
          <button className="btn-ghost" onClick={onClose}>{i18n.t('accounts.cancel')}</button>
          <button className="btn-primary" onClick={onSubmit} disabled={saveAccount.isPending}>{i18n.t('accounts.save')}</button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="grid grid-cols-2 gap-3">
        <FormField label={i18n.t('accounts.accountName')} htmlFor="acc-name" error={errors.name && i18n.t('accounts.required')} className="col-span-2">
          <input id="acc-name" className="input" {...register('name', { required: true })} />
        </FormField>
        <FormField label={i18n.t('accounts.broker')} htmlFor="acc-broker">
          <input id="acc-broker" className="input" {...register('broker')} />
        </FormField>
        <FormField label={i18n.t('accounts.market')} htmlFor="acc-market">
          <ControlledCombobox
            control={control}
            name="market_type"
            id="acc-market"
            options={MARKET_TYPES.map((type) => ({ value: type, label: marketTypeLabel(type) }))}
            allowClear={false}
          />
        </FormField>
        <FormField label={i18n.t('accounts.currency')} htmlFor="acc-currency">
          <input id="acc-currency" className="input uppercase" {...register('currency', { required: true })} />
        </FormField>
        <FormField label={i18n.t('accounts.initialCapitalLeaveEmpty')} htmlFor="acc-balance">
          <input id="acc-balance" inputMode="decimal" className="input" {...register('initial_balance')} />
        </FormField>
        <FormField label={i18n.t('accounts.accountAmountPerR')} htmlFor="acc-amount-per-r" className="col-span-2">
          <input id="acc-amount-per-r" inputMode="decimal" placeholder={i18n.t('accounts.useProfileDefault')} className="input" {...register('amount_per_r')} />
        </FormField>
        <label className="col-span-2 flex items-center gap-2 text-sm">
          <input type="checkbox" className="checkbox" {...register('is_active')} /> {i18n.t('accounts.active')}
        </label>
        {account && <ResetAccountSection account={account} onDone={onClose} />}
        {mutationError && <p className="col-span-2 text-sm text-loss">{mutationError.message}</p>}
      </form>
    </Modal>
  );
}
