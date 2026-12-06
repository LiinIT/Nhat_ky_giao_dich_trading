import { useTranslation } from 'react-i18next';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { Bias, NewsItem } from '../types/news';
import { eventSignal } from '../utils/eventSignal';
import { formatPreciseCountdown } from '../utils/newsRanking';
import { AssetSignalChips } from './AssetSignalChips';
import { currentIntlLocale } from '../i18n';

const AI_TONES: Record<Bias, string> = { bullish: 'text-profit', bearish: 'text-loss', neutral: 'text-muted' };

function ValuePair({ label, value }: { label: string; value: string | undefined }) {
  if (!value) return null;
  return (
    <span className="whitespace-nowrap">
      <span className="opacity-70">{label}</span> <span className="font-semibold text-text">{value}</span>
    </span>
  );
}

interface TickerRowProps {
  event: NewsItem;
  now: number;
  isAiUnlocked: boolean;
}

export function TickerRow({ event, now, isAiUnlocked }: TickerRowProps) {
  const { t } = useTranslation();
  const { priority, assets } = eventSignal(event, isAiUnlocked);
  const basisLabel = priority ? t(`ticker.basis.${priority.basis}`) : undefined;
  const time = new Date(event.published_at ?? 0).toLocaleString(currentIntlLocale(), { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  const hasValues = Boolean(event.data.previous || event.data.forecast);
  const aiBias = isAiUnlocked ? event.ai_bias : null;
  const isStrong = priority?.strength === 'strong';
  const StrengthIcon = isStrong ? TrendingUp : TrendingDown;

  return (
    <span className="flex h-full min-w-0 items-center gap-2 text-xs" title={`${event.currency} · ${event.title} · ${time}`}>
      <span className="shrink-0 font-bold">{event.currency}</span>
      <span className="hidden min-w-0 flex-1 truncate font-medium @sm:inline">{event.title}</span>
      {hasValues && (
        <span className="hidden shrink-0 items-center gap-1.5 rounded-md bg-surface/80 px-1.5 py-0.5 text-[10px] text-muted @2xl:flex">
          <ValuePair label={t('ticker.previous')} value={event.data.previous} />
          <ValuePair label={t('ticker.forecast')} value={event.data.forecast} />
        </span>
      )}
      {aiBias && <span className={`hidden shrink-0 rounded-md bg-surface/80 px-1.5 py-0.5 text-[10px] font-semibold @3xl:inline ${AI_TONES[aiBias]}`}>{t(`ticker.ai.${aiBias}`)}</span>}
      {priority && (
        <span
          className={`hidden shrink-0 items-center gap-0.5 rounded-md bg-surface/80 px-1.5 py-0.5 text-[10px] font-semibold @md:flex ${isStrong ? 'text-profit' : 'text-loss'}`}
          title={t('ticker.basisTitle', { basis: basisLabel })}
        >
          <StrengthIcon className="h-3 w-3" />
          {t(isStrong ? 'ticker.strong' : 'ticker.weak', { currency: priority.currency })}
        </span>
      )}
      <AssetSignalChips assets={assets} basisLabel={basisLabel} />
      <span className="ml-auto shrink-0 rounded-full bg-loss px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">
        {formatPreciseCountdown(event.published_at, now)}
      </span>
    </span>
  );
}
