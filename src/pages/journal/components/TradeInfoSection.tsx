import type { UseFormReturn } from 'react-hook-form';
import { isValidDecimal, type TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import type { TradingAccount } from '../../../types/account';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { useAddOption } from '../../../hooks/useProfile';
import { i18n } from '../../../i18n';

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
  accounts: TradingAccount[];
}

const INVALID_NUMBER = i18n.t('journal.invalidNumber');
const SIDE_OPTIONS = [
  { value: 'buy', label: 'BUY' },
  { value: 'sell', label: 'SELL' },
];
const toUpper = (text: string) => text.toUpperCase();

export function TradeInfoSection({ form, options, accounts }: SectionProps) {
  const { register, control, formState: { errors } } = form;
  const addOption = useAddOption();
  const decimal = { validate: (v: string) => isValidDecimal(v) || INVALID_NUMBER };
  const accountOptions = accounts.map((account) => ({ value: account.id, label: account.name }));

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">{i18n.t('journal.tradeInfo')}</legend>
      <FormField label={i18n.t('journal.account')} htmlFor="account_id">
        <ControlledCombobox control={control} name="account_id" id="account_id" options={accountOptions} placeholder={i18n.t('journal.unassigned')} />
      </FormField>
      <FormField label={i18n.t('journal.asset')} htmlFor="asset" error={errors.asset?.message}>
        <ControlledCombobox
          control={control}
          name="asset"
          id="asset"
          options={options.assets}
          allowCreate
          transform={toUpper}
          onCreate={(value) => addOption('assets', value)}
          rules={{ required: i18n.t('journal.required') }}
        />
      </FormField>
      <FormField label={i18n.t('journal.dateTime')} htmlFor="traded_at">
        <input id="traded_at" type="datetime-local" className="input" {...register('traded_at', { required: true })} />
      </FormField>
      <FormField label="BUY/SELL *" htmlFor="side">
        <ControlledCombobox control={control} name="side" id="side" options={SIDE_OPTIONS} allowClear={false} />
      </FormField>
      <FormField label={i18n.t('journal.entryTf')} htmlFor="timeframe">
        <ControlledCombobox
          control={control}
          name="timeframe"
          id="timeframe"
          options={options.timeframes}
          allowCreate
          transform={toUpper}
          onCreate={(value) => addOption('timeframes', value)}
        />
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
