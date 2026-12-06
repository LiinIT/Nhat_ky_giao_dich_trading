import type { UseFormReturn } from 'react-hook-form';
import type { TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { useAddOption } from '../../../hooks/useProfile';
import { i18n } from '../../../i18n';

interface TrendInputProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
  label: string;
  timeframeName: 'trend_small_tf' | 'trend_large_tf';
  trendName: 'trend_small' | 'trend_large';
}

export function TrendInput({ form, options, label, timeframeName, trendName }: TrendInputProps) {
  const addOption = useAddOption();

  return (
    <FormField label={label} className="col-span-2">
      <div className="grid grid-cols-[110px_1fr] gap-2">
        <ControlledCombobox
          control={form.control}
          name={timeframeName}
          options={options.timeframes}
          placeholder="TF"
          allowCreate
          transform={(text) => text.toUpperCase()}
          onCreate={(value) => addOption('timeframes', value)}
        />
        <ControlledCombobox
          control={form.control}
          name={trendName}
          options={options.trends}
          placeholder={i18n.t('journal.trend')}
          allowCreate
          onCreate={(value) => addOption('trends', value)}
        />
      </div>
    </FormField>
  );
}
