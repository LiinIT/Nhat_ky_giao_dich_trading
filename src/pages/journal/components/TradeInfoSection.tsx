import type { UseFormReturn } from 'react-hook-form';
import type { TradeFormValues } from './tradeFormValues';
import { isValidDecimal } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import type { TradingAccount } from '../../../types/account';
import { FormField } from '../../../components/form/FormField';
import { OptionSelect } from '../../../components/form/OptionSelect';

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
  accounts: TradingAccount[];
}

const INVALID_NUMBER = 'Số không hợp lệ';

export function TradeInfoSection({ form, options, accounts }: SectionProps) {
  const { register, formState: { errors } } = form;
  const decimal = { validate: (v: string) => isValidDecimal(v) || INVALID_NUMBER };

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">Thông tin lệnh</legend>
      <FormField label="Tài khoản" htmlFor="account_id">
        <select id="account_id" className="input" {...register('account_id')}>
          <option value="">— Không gán —</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>{account.name}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Tài sản *" htmlFor="asset" error={errors.asset?.message}>
        <input id="asset" className="input uppercase" list="asset-options" {...register('asset', { required: 'Bắt buộc' })} />
        <datalist id="asset-options">
          {options.assets.map((asset) => <option key={asset} value={asset} />)}
        </datalist>
      </FormField>
      <FormField label="Ngày giờ *" htmlFor="traded_at">
        <input id="traded_at" type="datetime-local" className="input" {...register('traded_at', { required: true })} />
      </FormField>
      <FormField label="BUY/SELL *" htmlFor="side">
        <select id="side" className="input" {...register('side')}>
          <option value="buy">BUY</option>
          <option value="sell">SELL</option>
        </select>
      </FormField>
      <FormField label="TF" htmlFor="timeframe">
        <OptionSelect id="timeframe" options={options.timeframes} {...register('timeframe')} />
      </FormField>
      <FormField label="Entry" htmlFor="entry" error={errors.entry?.message}>
        <input id="entry" inputMode="decimal" className="input" {...register('entry', decimal)} />
      </FormField>
      <FormField label="Stop loss" htmlFor="stop_loss" error={errors.stop_loss?.message}>
        <input id="stop_loss" inputMode="decimal" className="input" {...register('stop_loss', decimal)} />
      </FormField>
      <FormField label="Take profit" htmlFor="take_profit" error={errors.take_profit?.message}>
        <input id="take_profit" inputMode="decimal" className="input" {...register('take_profit', decimal)} />
      </FormField>
    </fieldset>
  );
}
