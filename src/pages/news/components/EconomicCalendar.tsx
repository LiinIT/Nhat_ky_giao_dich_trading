import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { NewsListProps } from './newsListProps';
import { useNews } from '../../../hooks/useNews';
import { useNow } from '../../../hooks/useNow';
import { useAiUnlock } from '../../../hooks/aiUnlock';
import { log } from '../../../lib/logger';
import { Combobox } from '../../../components/form/Combobox';
import { groupCalendarWeeks, isAwaitingActual } from '../../../utils/eventPriority';
import { CalendarWeekSection } from './CalendarWeekSection';
import { i18n } from '../../../i18n';

const FAST_TICK_MS = 1_000;
const SLOW_TICK_MS = 30_000;
const FAST_TICK_WINDOW_MS = 60 * 60_000;
const AWAITING_REFETCH_MS = 60_000;

type ImpactFilter = 'high' | 'important' | 'all';

const IMPACT_FILTERS: { value: ImpactFilter; label: string; impacts: string[] }[] = [
  { value: 'high', label: 'High', impacts: ['High'] },
  { value: 'important', label: 'High + Medium', impacts: ['High', 'Medium'] },
  { value: 'all', label: i18n.t('news.all'), impacts: ['High', 'Medium', 'Low', 'Holiday', 'Non-Economic'] },
];

export function EconomicCalendar({ items, reviewsByNewsId, onReview }: NewsListProps) {
  const [impactFilter, setImpactFilter] = useState<ImpactFilter>('important');
  const [currency, setCurrency] = useState('');
  const hasImminentEvent = items.some((item) => {
    const remaining = new Date(item.published_at ?? 0).getTime() - Date.now();
    return remaining > -FAST_TICK_WINDOW_MS && remaining < FAST_TICK_WINDOW_MS;
  });
  const now = useNow(hasImminentEvent ? FAST_TICK_MS : SLOW_TICK_MS);
  const { isUnlocked } = useAiUnlock();
  const { refetch } = useNews();

  const currencies = useMemo(() => [...new Set(items.map((item) => item.currency).filter(Boolean) as string[])].sort(), [items]);
  const filtered = useMemo(() => {
    const impacts = IMPACT_FILTERS.find((filter) => filter.value === impactFilter)?.impacts ?? [];
    return items.filter((item) => impacts.includes(item.impact ?? '') && (!currency || item.currency === currency));
  }, [items, impactFilter, currency]);
  const minuteBucket = Math.floor(now / AWAITING_REFETCH_MS);
  const weeks = useMemo(() => groupCalendarWeeks(filtered, new Date(minuteBucket * AWAITING_REFETCH_MS)), [filtered, minuteBucket]);
  const hasAwaiting = items.some((item) => isAwaitingActual(item, now));

  useEffect(() => {
    if (!hasAwaiting) return;
    log.d('[EconomicCalendar] awaiting actual values, polling');
    const timer = window.setInterval(() => refetch(), AWAITING_REFETCH_MS);
    return () => window.clearInterval(timer);
  }, [hasAwaiting, refetch]);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-full bg-surface-2 p-1">
          {IMPACT_FILTERS.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setImpactFilter(filter.value)}
              className={`relative rounded-full px-3 py-1 text-xs transition-colors ${impactFilter === filter.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
            >
              {impactFilter === filter.value && (
                <motion.span layoutId="impact-filter" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
              )}
              <span className="relative">{filter.label}</span>
            </button>
          ))}
        </div>
        <div className="w-40">
          <Combobox value={currency} onChange={setCurrency} options={currencies} placeholder={i18n.t('news.allCurrencies')} />
        </div>
        {hasAwaiting && <span className="text-xs text-accent">{i18n.t('news.waitingActualFiguresUpdates')}</span>}
      </div>
      {weeks.map((week) => (
        <CalendarWeekSection
          key={week.label}
          week={week}
          now={now}
          isAiUnlocked={isUnlocked}
          reviewsByNewsId={reviewsByNewsId}
          onReview={onReview}
        />
      ))}
    </>
  );
}
