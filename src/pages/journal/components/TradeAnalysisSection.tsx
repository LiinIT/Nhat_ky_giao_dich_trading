import { Controller, type UseFormReturn } from 'react-hook-form';
import type { TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import { FormField } from '../../../components/form/FormField';
import { OptionSelect } from '../../../components/form/OptionSelect';
import { ChipMultiSelect } from '../../../components/form/ChipMultiSelect';

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
}

export function TradeAnalysisSection({ form, options }: SectionProps) {
  const { register, control, formState: { errors } } = form;

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">Phân tích</legend>
      <FormField label="Xu hướng M15" htmlFor="trend_m15">
        <OptionSelect id="trend_m15" options={options.trends} {...register('trend_m15')} />
      </FormField>
      <FormField label="Xu hướng (khung lớn)" htmlFor="trend">
        <OptionSelect id="trend" options={options.trends} {...register('trend')} />
      </FormField>
      <FormField label="Mô hình biến động" htmlFor="volatility_pattern">
        <OptionSelect id="volatility_pattern" options={options.volatilityPatterns} {...register('volatility_pattern')} />
      </FormField>
      <FormField label="Xác suất (%)" htmlFor="probability" error={errors.probability?.message}>
        <input
          id="probability"
          type="number"
          min={0}
          max={100}
          className="input"
          {...register('probability', { min: { value: 0, message: '0–100' }, max: { value: 100, message: '0–100' } })}
        />
      </FormField>
      <FormField label="Yếu tố vào lệnh" className="col-span-full">
        <Controller
          control={control}
          name="entry_factors"
          render={({ field }) => <ChipMultiSelect options={options.entryFactors} value={field.value} onChange={field.onChange} />}
        />
      </FormField>
      <label className="col-span-full flex items-center gap-2 text-sm">
        <input type="checkbox" {...register('is_standard_setup')} />
        Đúng setup tiêu chuẩn
      </label>
    </fieldset>
  );
}
