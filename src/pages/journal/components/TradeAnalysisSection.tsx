import { Controller, type UseFormReturn } from 'react-hook-form';
import type { TradeFormValues } from './tradeFormValues';
import { volatilityPatternOptions } from '../../../constants/volatilityPatterns';
import type { OptionLists } from '../../../types/profile';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { EntryFactorPicker } from '../../../components/form/EntryFactorPicker';
import { useAddOption } from '../../../hooks/useProfile';
import { TrendInput } from './TrendInput';
import { i18n } from '../../../i18n';

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
}

export function TradeAnalysisSection({ form, options }: SectionProps) {
  const { register, control, watch } = form;
  const addOption = useAddOption();

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">{i18n.t('journal.analysis')}</legend>
      <TrendInput form={form} options={options} label={i18n.t('journal.lowerTimeframeTrend')} timeframeName="trend_small_tf" trendName="trend_small" />
      <TrendInput form={form} options={options} label={i18n.t('journal.higherTimeframeTrend')} timeframeName="trend_large_tf" trendName="trend_large" />
      <FormField label={i18n.t('journal.volatilityPattern')} htmlFor="volatility_pattern" className="col-span-full md:col-span-4">
        <ControlledCombobox
          control={control}
          name="volatility_pattern"
          id="volatility_pattern"
          options={volatilityPatternOptions(options.volatilityPatterns, watch('volatility_pattern'))}
          allowCreate
          onCreate={(value) => addOption('volatilityPatterns', value)}
        />
      </FormField>
      <div className="col-span-full">
        <Controller
          control={control}
          name="entry_factors"
          render={({ field }) => (
            <EntryFactorPicker
              label={i18n.t('journal.entryFactors')}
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
        {i18n.t('journal.standardSetup')}
      </label>
    </fieldset>
  );
}
