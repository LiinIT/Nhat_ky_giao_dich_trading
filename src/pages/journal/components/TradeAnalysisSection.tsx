import { Controller, type UseFormReturn } from 'react-hook-form';
import { isValidDecimal, type TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { EntryFactorPicker } from '../../../components/form/EntryFactorPicker';
import { useAddOption } from '../../../hooks/useProfile';
import { TrendInput } from './TrendInput';

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
}

const MAX_PROBABILITY = 100;

export function TradeAnalysisSection({ form, options }: SectionProps) {
  const { register, control, formState: { errors } } = form;
  const addOption = useAddOption();

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">Phân tích</legend>
      <TrendInput form={form} options={options} label="Xu hướng khung nhỏ" timeframeName="trend_small_tf" trendName="trend_small" />
      <TrendInput form={form} options={options} label="Xu hướng khung lớn" timeframeName="trend_large_tf" trendName="trend_large" />
      <FormField label="Mô hình biến động" htmlFor="volatility_pattern" className="col-span-2">
        <ControlledCombobox
          control={control}
          name="volatility_pattern"
          id="volatility_pattern"
          options={options.volatilityPatterns}
          allowCreate
          onCreate={(value) => addOption('volatilityPatterns', value)}
        />
      </FormField>
      <FormField label="Xác suất (%)" htmlFor="probability" error={errors.probability?.message} className="col-span-2">
        <ControlledCombobox
          control={control}
          name="probability"
          id="probability"
          options={options.probabilities.map((value) => ({ value, label: `${value}%` }))}
          allowCreate
          onCreate={(value) => addOption('probabilities', value)}
          rules={{
            validate: (v: string) =>
              !v || (isValidDecimal(v) && Number(v) >= 0 && Number(v) <= MAX_PROBABILITY) || 'Từ 0 đến 100',
          }}
        />
      </FormField>
      <div className="col-span-full">
        <Controller
          control={control}
          name="entry_factors"
          render={({ field }) => (
            <EntryFactorPicker
              label="Yếu tố vào lệnh"
              value={field.value}
              onChange={field.onChange}
              customFactors={options.entryFactors}
              onCreate={(value) => addOption('entryFactors', value)}
            />
          )}
        />
      </div>
      <label className="col-span-full flex items-center gap-2 text-sm">
        <input type="checkbox" className="checkbox" {...register('is_standard_setup')} />
        Đúng setup tiêu chuẩn
      </label>
    </fieldset>
  );
}
