import { useEffect, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { AUTO_R_BY_RESULT, computeRiskReward, isValidDecimal, suggestExitType, type TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import type { Trade } from '../../../types/trade';
import { ResultFacts } from './ResultFacts';
import { EXIT_TYPES, TRADE_RESULTS } from '../../../constants/options';
import { exitTypeLabel, resultLabel } from '../../../i18n/labels';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { useAddOption } from '../../../hooks/useProfile';
import { formatSigned } from '../../../utils/format';

const INVALID_NUMBER = 'Số không hợp lệ';
const resultOptions = () => TRADE_RESULTS.map((value) => ({ value, label: resultLabel(value) }));
const exitTypeOptions = () => EXIT_TYPES.map((value) => ({ value, label: exitTypeLabel(value) }));

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  options: OptionLists;
  importedTrade: Trade | null;
}

export function TradeResultSection({ form, options, importedTrade }: SectionProps) {
  const [isFactsUnlocked, setIsFactsUnlocked] = useState(false);
  const isLocked = importedTrade !== null && !isFactsUnlocked;
  const needsR = !isLocked || importedTrade?.rr_achieved === null;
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

  const suggestedExit = suggestExitType({
    side: watch('side'),
    entry: watch('entry'),
    stop_loss: watch('stop_loss'),
    take_profit: watch('take_profit'),
    exit_price: watch('exit_price'),
  });
  const suggestedRiskReward = computeRiskReward(watch('entry'), watch('stop_loss'), watch('take_profit'));

  return (
    <fieldset className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">Kết quả</legend>
      {isLocked && importedTrade && <ResultFacts trade={importedTrade} onEdit={() => setIsFactsUnlocked(true)} />}
      {!isLocked && (
        <FormField label="Kết quả" htmlFor="result">
          <ControlledCombobox control={control} name="result" id="result" options={resultOptions()} allowClear={false} />
        </FormField>
      )}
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
      {needsR && (
        <FormField label={isLocked ? 'R:R đạt được (cần bổ sung)' : 'R:R đạt được'} htmlFor="rr_achieved" error={errors.rr_achieved?.message}>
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
      )}
      {!isLocked && (
        <>
      <FormField label="PnL (tiền)" htmlFor="pnl" error={errors.pnl?.message}>
        <input id="pnl" inputMode="decimal" className="input" {...register('pnl', decimal)} />
      </FormField>
      <FormField label="Giá thoát" htmlFor="exit_price" error={errors.exit_price?.message}>
        <input id="exit_price" inputMode="decimal" className="input" {...register('exit_price', decimal)} />
      </FormField>
      <FormField label="Thời gian đóng" htmlFor="closed_at">
        <input id="closed_at" type="datetime-local" className="input" {...register('closed_at')} />
      </FormField>
      <FormField label="Kiểu thoát lệnh" htmlFor="exit_type" className="col-span-2">
        <ControlledCombobox
          control={control}
          name="exit_type"
          id="exit_type"
          options={exitTypeOptions()}
          placeholder={suggestedExit ? `Tự động: ${exitTypeLabel(suggestedExit)}` : 'Tự xác định khi có giá thoát'}
        />
      </FormField>
        </>
      )}
      <FormField label="MAE (R) — giá đi ngược tối đa" htmlFor="mae_r" error={errors.mae_r?.message} className="col-span-2">
        <input id="mae_r" inputMode="decimal" placeholder="vd 0.6" className="input" {...register('mae_r', nonNegative)} />
      </FormField>
      <FormField label="MFE (R) — giá đi thuận tối đa" htmlFor="mfe_r" error={errors.mfe_r?.message} className="col-span-2">
        <input id="mfe_r" inputMode="decimal" placeholder="vd 2.4" className="input" {...register('mfe_r', nonNegative)} />
      </FormField>
      {!isLocked && (
        <div className="col-span-full flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('hit_2r')} /> Chạm 2R</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('hit_3r')} /> Chạm 3R</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('moved_entry_at_1_5r')} /> 1,5R kéo SL về entry</label>
        </div>
      )}
    </fieldset>
  );
}
