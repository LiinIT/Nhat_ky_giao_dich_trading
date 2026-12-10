import { useEffect, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { AUTO_R_BY_RESULT, computeRFromPnl, computeRiskReward, isValidDecimal, suggestExitType, type TradeFormValues } from './tradeFormValues';
import type { OptionLists } from '../../../types/profile';
import type { Trade } from '../../../types/trade';
import { ResultFacts } from './ResultFacts';
import { EXIT_TYPES, TRADE_RESULTS } from '../../../constants/options';
import { exitTypeLabel, resultLabel } from '../../../i18n/labels';
import { FormField } from '../../../components/form/FormField';
import { ControlledCombobox } from '../../../components/form/ControlledCombobox';
import { useAddOption } from '../../../hooks/useProfile';
import { useAmountPerR } from '../../../hooks/useAmountPerR';
import { log } from '../../../lib/logger';
import { formatSigned } from '../../../utils/format';
import { i18n } from '../../../i18n';

const INVALID_NUMBER = i18n.t('journal.invalidNumber');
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
  const resolveAmountPerR = useAmountPerR();
  const decimal = { validate: (v: string) => isValidDecimal(v) || INVALID_NUMBER };
  const requiredWhenClosed = {
    validate: (v: string) => {
      if (getValues('result') !== 'open' && !v.trim()) return i18n.t('journal.requiredOnceThereResult');
      return isValidDecimal(v) || INVALID_NUMBER;
    },
  };
  const nonNegative = { validate: (v: string) => (isValidDecimal(v) && !v.trim().startsWith('-')) || i18n.t('journal.number0') };

  useEffect(() => {
    const autoR = AUTO_R_BY_RESULT[result];
    if (autoR !== undefined && !getValues('rr_achieved').trim()) {
      setValue('rr_achieved', autoR, { shouldDirty: true });
    }
  }, [result, getValues, setValue]);

  useEffect(() => {
    const subscription = watch((values, { name }) => {
      if (name !== 'pnl' && name !== 'account_id') return;
      const amountPerR = resolveAmountPerR(values.account_id ?? '');
      const r = computeRFromPnl(values.pnl ?? '', amountPerR);
      if (r === null) return;
      log.d(`[TradeResultSection] R from PnL pnl=${values.pnl} amountPerR=${amountPerR} r=${r}`);
      setValue('rr_achieved', String(r), { shouldDirty: true, shouldValidate: true });
    });
    return () => subscription.unsubscribe();
  }, [resolveAmountPerR, watch, setValue]);

  const amountPerR = resolveAmountPerR(watch('account_id'));
  const suggestedRFromPnl = computeRFromPnl(watch('pnl'), amountPerR);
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
      <legend className="col-span-full mb-2 text-sm font-semibold text-accent">{i18n.t('journal.result')}</legend>
      {isLocked && importedTrade && <ResultFacts trade={importedTrade} onEdit={() => setIsFactsUnlocked(true)} />}
      {!isLocked && (
        <FormField label={i18n.t('journal.result')} htmlFor="result">
          <ControlledCombobox control={control} name="result" id="result" options={resultOptions()} allowClear={false} />
        </FormField>
      )}
      <FormField label={i18n.t('journal.plannedRiskReward')} htmlFor="risk_reward" error={errors.risk_reward?.message}>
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
            {i18n.t('journal.fromPrices1', { suggestedRiskReward })}
          </button>
        )}
      </FormField>
      {needsR && (
        <FormField label={isLocked ? i18n.t('journal.rRAchievedNeeds') : i18n.t('journal.rRAchieved2')} htmlFor="rr_achieved" error={errors.rr_achieved?.message}>
          <ControlledCombobox
            control={control}
            name="rr_achieved"
            id="rr_achieved"
            options={options.rrResults.map((value) => ({ value, label: formatSigned(Number(value), 'R') }))}
            allowCreate
            onCreate={(value) => addOption('rrResults', value)}
            rules={requiredWhenClosed}
          />
          {suggestedRFromPnl !== null && String(suggestedRFromPnl) !== watch('rr_achieved').trim() && (
            <button
              type="button"
              className="mt-1 text-xs text-accent hover:underline"
              onClick={() => setValue('rr_achieved', String(suggestedRFromPnl), { shouldDirty: true, shouldValidate: true })}
            >
              {i18n.t('journal.fromPnl', { r: formatSigned(suggestedRFromPnl, 'R'), amountPerR })}
            </button>
          )}
        </FormField>
      )}
      {!isLocked && (
        <>
      <FormField label={i18n.t('journal.pnlMoney')} htmlFor="pnl" error={errors.pnl?.message}>
        <input id="pnl" inputMode="decimal" className="input" {...register('pnl', decimal)} />
      </FormField>
      <FormField label={i18n.t('journal.exitPrice')} htmlFor="exit_price" error={errors.exit_price?.message}>
        <input id="exit_price" inputMode="decimal" className="input" {...register('exit_price', decimal)} />
      </FormField>
      <FormField label={i18n.t('journal.closeTime')} htmlFor="closed_at">
        <input id="closed_at" type="datetime-local" className="input" {...register('closed_at')} />
      </FormField>
      <FormField label={i18n.t('journal.exitType2')} htmlFor="exit_type" className="col-span-2">
        <ControlledCombobox
          control={control}
          name="exit_type"
          id="exit_type"
          options={exitTypeOptions()}
          placeholder={suggestedExit ? i18n.t('journal.auto', { suggestedExit: exitTypeLabel(suggestedExit) }) : i18n.t('journal.detectedOnceThereExit')}
        />
      </FormField>
        </>
      )}
      <FormField label={i18n.t('journal.maeRMaxAdverse')} htmlFor="mae_r" error={errors.mae_r?.message} className="col-span-2">
        <input id="mae_r" inputMode="decimal" placeholder="vd 0.6" className="input" {...register('mae_r', nonNegative)} />
      </FormField>
      <FormField label={i18n.t('journal.mfeRMaxFavourable')} htmlFor="mfe_r" error={errors.mfe_r?.message} className="col-span-2">
        <input id="mfe_r" inputMode="decimal" placeholder="vd 2.4" className="input" {...register('mfe_r', nonNegative)} />
      </FormField>
      {!isLocked && (
        <div className="col-span-full flex flex-wrap gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('hit_2r')} /> {i18n.t('journal.hit2r')}</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('hit_3r')} /> {i18n.t('journal.hit3r')}</label>
          <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" {...register('moved_entry_at_1_5r')} /> {i18n.t('journal.slEntry15r')}</label>
        </div>
      )}
    </fieldset>
  );
}
