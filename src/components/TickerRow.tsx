import { TrendingDown, TrendingUp } from 'lucide-react';
import type { Bias, NewsItem } from '../types/news';
import type { PriorityBasis } from '../utils/eventPriority';
import { eventSignal } from '../utils/eventSignal';
import { formatPreciseCountdown } from '../utils/newsRanking';
import { AssetSignalChips } from './AssetSignalChips';

const BASIS_LABELS: Record<PriorityBasis, string> = { actual: 'thực tế', ai: 'AI dự báo', crowd: 'đám đông cược', forecast: 'kỳ vọng so với kỳ trước' };
const AI_LABELS: Record<Bias, { text: string; className: string }> = {
  bullish: { text: 'AI: Tăng', className: 'text-profit' },
  bearish: { text: 'AI: Giảm', className: 'text-loss' },
  neutral: { text: 'AI: Trung lập', className: 'text-muted' },
};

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
  const { priority, assets } = eventSignal(event, isAiUnlocked);
  const time = new Date(event.published_at ?? 0).toLocaleString('vi-VN', { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  const hasValues = Boolean(event.data.previous || event.data.forecast);
  const aiLabel = isAiUnlocked && event.ai_bias ? AI_LABELS[event.ai_bias] : null;
  const isStrong = priority?.strength === 'strong';
  const StrengthIcon = isStrong ? TrendingUp : TrendingDown;

  return (
    <span className="flex h-full min-w-0 items-center gap-2 text-xs" title={`${event.currency} · ${event.title} · ${time}`}>
      <span className="shrink-0 font-bold">{event.currency}</span>
      <span className="hidden min-w-0 flex-1 truncate font-medium @sm:inline">{event.title}</span>
      {hasValues && (
        <span className="hidden shrink-0 items-center gap-1.5 rounded-md bg-surface/80 px-1.5 py-0.5 text-[10px] text-muted @2xl:flex">
          <ValuePair label="Trước" value={event.data.previous} />
          <ValuePair label="KV" value={event.data.forecast} />
        </span>
      )}
      {aiLabel && <span className={`hidden shrink-0 rounded-md bg-surface/80 px-1.5 py-0.5 text-[10px] font-semibold @3xl:inline ${aiLabel.className}`}>{aiLabel.text}</span>}
      {priority && (
        <span
          className={`hidden shrink-0 items-center gap-0.5 rounded-md bg-surface/80 px-1.5 py-0.5 text-[10px] font-semibold @md:flex ${isStrong ? 'text-profit' : 'text-loss'}`}
          title={`Căn cứ: ${BASIS_LABELS[priority.basis]}`}
        >
          <StrengthIcon className="h-3 w-3" />
          {priority.currency} {isStrong ? 'mạnh' : 'yếu'}
        </span>
      )}
      <AssetSignalChips assets={assets} basisLabel={priority ? BASIS_LABELS[priority.basis] : undefined} />
      <span className="ml-auto shrink-0 rounded-full bg-loss px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-white">
        {formatPreciseCountdown(event.published_at, now)}
      </span>
    </span>
  );
}
