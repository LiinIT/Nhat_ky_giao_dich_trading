import type { UseFormReturn } from 'react-hook-form';
import { computeRiskReward, isValidDecimal, type TradeFormValues } from './tradeFormValues';
import { RESULT_LABELS } from '../../../constants/options';
import { FormField } from '../../../components/form/FormField';

const INVALID_NUMBER = 'Số không hợp lệ';

export function TradeResultSection({ form }: { form: UseFormReturn<TradeFormValues> }) {
  const { register, watch, setValue, formState: { errors } } = form;
  const decimal = { validate: (v: string) => isValidDecimal(v) || INVALID_NUMBER };
  const suggestedRiskReward = computeRiskReward(watch('entry'), watch('stop_loss'), watch('take_profit'));

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">Kết quả</legend>
      <FormField label="Kết quả" htmlFor="result">
        <select id="result" className="input" {...register('result')}>
          {Object.entries(RESULT_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Risk/Reward dự kiến (1:x)" htmlFor="risk_reward" error={errors.risk_reward?.message}>
        <input id="risk_reward" inputMode="decimal" className="input" {...register('risk_reward', decimal)} />
        {suggestedRiskReward !== null && (
          <button
            type="button"
            className="mt-1 text-xs text-accent hover:underline"
            onClick={() => setValue('risk_reward', String(suggestedRiskReward))}
          >
            Tính từ giá: 1:{suggestedRiskReward}
          </button>
        )}
      </FormField>
      <FormField label="R:R đạt được (vd 2, -1, 0)" htmlFor="rr_achieved" error={errors.rr_achieved?.message}>
        <input id="rr_achieved" inputMode="decimal" className="input" {...register('rr_achieved', decimal)} />
      </FormField>
      <FormField label="PnL (tiền)" htmlFor="pnl" error={errors.pnl?.message}>
        <input id="pnl" inputMode="decimal" className="input" {...register('pnl', decimal)} />
      </FormField>
      <div className="col-span-full flex flex-wrap gap-5 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" {...register('hit_2r')} /> Chạm 2R</label>
        <label className="flex items-center gap-2"><input type="checkbox" {...register('hit_3r')} /> Chạm 3R</label>
        <label className="flex items-center gap-2"><input type="checkbox" {...register('moved_entry_at_1_5r')} /> 1,5R kéo SL về entry</label>
      </div>
    </fieldset>
  );
}
