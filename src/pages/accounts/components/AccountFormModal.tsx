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

interface FormValues {
  name: string;
  broker: string;
  market_type: string;
  currency: string;
  initial_balance: string;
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
      is_active: account?.is_active ?? true,
    },
  });

  const onSubmit = handleSubmit((values) => {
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
        },
      },
      { onSuccess: onClose },
    );
  });

  const handleDelete = () => account && deleteAccount.mutate(account.id, { onSuccess: onClose });
  const mutationError = saveAccount.error ?? deleteAccount.error;

  return (
    <Modal
      title={account ? 'Sửa tài khoản' : 'Tài khoản mới'}
      onClose={onClose}
      footer={
        <>
          {account && !isConfirmingDelete && (
            <button className="btn-danger mr-auto" onClick={() => setIsConfirmingDelete(true)}>Xoá</button>
          )}
          {isConfirmingDelete && (
            <button className="btn-danger mr-auto" onClick={handleDelete} disabled={deleteAccount.isPending}>
              Xác nhận xoá (lệnh sẽ bị bỏ gán)
            </button>
          )}
          <button className="btn-ghost" onClick={onClose}>Huỷ</button>
          <button className="btn-primary" onClick={onSubmit} disabled={saveAccount.isPending}>Lưu</button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="grid grid-cols-2 gap-3">
        <FormField label="Tên tài khoản *" htmlFor="acc-name" error={errors.name && 'Bắt buộc'} className="col-span-2">
          <input id="acc-name" className="input" {...register('name', { required: true })} />
        </FormField>
        <FormField label="Sàn / Broker" htmlFor="acc-broker">
          <input id="acc-broker" className="input" {...register('broker')} />
        </FormField>
        <FormField label="Thị trường" htmlFor="acc-market">
          <ControlledCombobox
            control={control}
            name="market_type"
            id="acc-market"
            options={MARKET_TYPES.map((type) => ({ value: type, label: marketTypeLabel(type) }))}
            allowClear={false}
          />
        </FormField>
        <FormField label="Đơn vị tiền" htmlFor="acc-currency">
          <input id="acc-currency" className="input uppercase" {...register('currency', { required: true })} />
        </FormField>
        <FormField label="Vốn ban đầu (bỏ trống nếu nhập báo cáo MT5)" htmlFor="acc-balance">
          <input id="acc-balance" inputMode="decimal" className="input" {...register('initial_balance')} />
        </FormField>
        <label className="col-span-2 flex items-center gap-2 text-sm">
          <input type="checkbox" className="checkbox" {...register('is_active')} /> Đang hoạt động
        </label>
        {mutationError && <p className="col-span-2 text-sm text-loss">{mutationError.message}</p>}
      </form>
    </Modal>
  );
}
