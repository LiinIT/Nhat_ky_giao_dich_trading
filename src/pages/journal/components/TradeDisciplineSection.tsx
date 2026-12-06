import { useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Controller, type UseFormReturn } from 'react-hook-form';
import type { TradeFormValues } from './tradeFormValues';
import type { TradingRule } from '../../../types/journal';
import type { NewsItem } from '../../../types/news';
import { ChipMultiSelect } from '../../../components/form/ChipMultiSelect';
import { FormField } from '../../../components/form/FormField';
import { findNearbyHighImpactEvents } from '../../../utils/newsTiming';
import { formatDateTime } from '../../../utils/format';
import { i18n } from '../../../i18n';

interface SectionProps {
  form: UseFormReturn<TradeFormValues>;
  rules: TradingRule[];
  news: NewsItem[];
}

export function TradeDisciplineSection({ form, rules, news }: SectionProps) {
  const { control, register, watch } = form;
  const tradedAt = watch('traded_at');
  const followed = watch('rules_followed');
  const nearbyEvents = useMemo(
    () => (tradedAt ? findNearbyHighImpactEvents(news, new Date(tradedAt)) : []),
    [news, tradedAt],
  );

  return (
    <fieldset className="grid gap-3">
      <legend className="mb-2 text-sm font-semibold text-accent">{i18n.t('journal.disciplineNews')}</legend>
      <FormField label={rules.length ? i18n.t('journal.rulesFollowed', { count: followed.length, count2: rules.length }) : i18n.t('journal.rulesFollowed2')}>
        {rules.length ? (
          <Controller
            control={control}
            name="rules_followed"
            render={({ field }) => (
              <ChipMultiSelect options={rules.map((rule) => rule.content)} value={field.value} onChange={field.onChange} />
            )}
          />
        ) : (
          <p className="text-xs text-muted">{i18n.t('journal.noRulesYetAdd')}</p>
        )}
      </FormField>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="checkbox" {...register('is_news_trade')} />
        {i18n.t('journal.newsTradeCloseNews')}
      </label>
      {nearbyEvents.length > 0 && (
        <div className="flex items-start gap-2 rounded-2xl bg-warn/10 px-3 py-2 text-xs text-warn">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{i18n.t('journal.importantNewsWithin30')}{' '}
          {nearbyEvents.map((event) => `${event.currency} ${event.title} (${formatDateTime(event.published_at)})`).join(' · ')}</span>
        </div>
      )}
    </fieldset>
  );
}
