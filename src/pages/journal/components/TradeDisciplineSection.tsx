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
      <legend className="mb-2 text-sm font-semibold text-accent">Kỷ luật & tin tức</legend>
      <FormField label={rules.length ? `Quy tắc đã tuân thủ (${followed.length}/${rules.length})` : 'Quy tắc đã tuân thủ'}>
        {rules.length ? (
          <Controller
            control={control}
            name="rules_followed"
            render={({ field }) => (
              <ChipMultiSelect options={rules.map((rule) => rule.content)} value={field.value} onChange={field.onChange} />
            )}
          />
        ) : (
          <p className="text-xs text-muted">Chưa có quy tắc. Thêm ở trang Phân tích & Kiểm kê → Checklist.</p>
        )}
      </FormField>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="checkbox" {...register('is_news_trade')} />
        Lệnh giao dịch theo tin / gần giờ ra tin
      </label>
      {nearbyEvents.length > 0 && (
        <div className="flex items-start gap-2 rounded-2xl bg-warn/10 px-3 py-2 text-xs text-warn">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>Có tin quan trọng trong ±30 phút:{' '}
          {nearbyEvents.map((event) => `${event.currency} ${event.title} (${formatDateTime(event.published_at)})`).join(' · ')}</span>
        </div>
      )}
    </fieldset>
  );
}
