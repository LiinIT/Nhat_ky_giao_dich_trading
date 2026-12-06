import { useEffect } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { AUTO_R_BY_RESULT, computeRiskReward, isValidDecimal, type TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import { RESULT_LABELS } from '../../../constants/options';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { useAddOption } from '../../../hooks/useProfile';
import { formatSigned } from '../../../utils/format';

const INVALID_NUMBER = 'Số không hợp lệ';
const RESULT_OPTIONS = Object.entries(RESULT_LABELS).map(([value, label]) => ({ value, label }));

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
}

export function TradeResultSection({ form, options }: SectionProps) {
  const { register, control, watch, setValue, getValues, formState: { errors } } = form;
  const result = watch('result');
  const addOption = useAddOption();
  const decimal = { validate: (v: string) => isValidDecimal(v) || INVALID_NUMBER };
  const requiredWhenClosed = {
    validate: (v: string) => {
      if (getValues('result') !== 'open' && !v.trim()) return 'Bắt buộc khi đã có kết quả';
      return isValidDecimal(v) || INVALID_NUMBER;
    },
  };
  const nonNegative = { validate: (v: string) => (isValidDecimal(v) && !v.trim().startsWith('-')) || 'Số ≥ 0' };

  useEffect(() => {
    const autoR = AUTO_R_BY_RESULT[result];
    if (autoR !== undefined && !getValues('rr_achieved').trim()) {
      setValue('rr_achieved', autoR, { shouldDirty: true });
    }
  }, [result, getValues, setValue]);

  const suggestedRiskReward = computeRiskReward(watch('entry'), watch('stop_loss'), watch('take_profit'));

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">Kết quả</legend>
      <FormField label="Kết quả" htmlFor="result">
        <ControlledCombobox control={control} name="result" id="result" options={RESULT_OPTIONS} allowClear={false} />
      </FormField>
      <FormField label="Risk/Reward dự kiến" htmlFor="risk_reward" error={errors.risk_reward?.message}>
        <ControlledCombobox
          control={control}
          name="risk_reward"
          id="risk_reward"
          options={options.riskRewards.map((value) => ({ value, label: `1:${value}` }))}
          allowCreate
          onCreate={(value) => addOption('riskRewards', value)}
          rules={decimal}
        />
        {suggestedRiskReward !== null && (
          <button
            type="button"
            className="mt-1 text-xs text-accent hover:underline"
            onClick={() => setValue('risk_reward', String(suggestedRiskReward), { shouldDirty: true })}
          >
            Tính từ giá: 1:{suggestedRiskReward}
          </button>
        )}
      </FormField>
      <FormField label="R:R đạt được" htmlFor="rr_achieved" error={errors.rr_achieved?.message}>
        <ControlledCombobox
          control={control}
          name="rr_achieved"
          id="rr_achieved"
          options={options.rrResults.map((value) => ({ value, label: formatSigned(Number(value), 'R') }))}
          allowCreate
          onCreate={(value) => addOption('rrResults', value)}
          rules={requiredWhenClosed}
        />
      </FormField>
      <FormField label="PnL (tiền)" htmlFor="pnl" error={errors.pnl?.message}>
        <input id="pnl" inputMode="decimal" className="input" {...register('pnl', decimal)} />
      </FormField>
      <FormField label="MAE (R) — giá đi ngược tối đa" htmlFor="mae_r" error={errors.mae_r?.message} className="col-span-2">
        <input id="mae_r" inputMode="decimal" placeholder="vd 0.6" className="input" {...register('mae_r', nonNegative)} />
      </FormField>
      <FormField label="MFE (R) — giá đi thuận tối đa" htmlFor="mfe_r" error={errors.mfe_r?.message} className="col-span-2">
        <input id="mfe_r" inputMode="decimal" placeholder="vd 2.4" className="input" {...register('mfe_r', nonNegative)} />
      </FormField>
      <div className="col-span-full flex flex-wrap gap-5 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('hit_2r')} /> Chạm 2R</label>
        <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('hit_3r')} /> Chạm 3R</label>
        <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('moved_entry_at_1_5r')} /> 1,5R kéo SL về entry</label>
      </div>
    </fieldset>
  );
}
