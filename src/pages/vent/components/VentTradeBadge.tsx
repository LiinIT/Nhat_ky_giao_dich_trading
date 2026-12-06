import { CalendarDays, CandlestickChart } from 'lucide-react';
import { SIDE_LABELS } from '../../../constants/options';
import { resultLabel } from '../../../i18n/labels';
import type { VentPost } from '../../../types/vent';
import { formatDate, formatSigned, valueTone } from '../../../utils/format';
import { i18n } from '../../../i18n';

export function VentTradeBadge({ post }: { post: VentPost }) {
  if (post.trade_asset && post.trade_side && post.trade_result) {
    return (
      <span className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-surface-3 px-2.5 py-0.5 text-[11px]">
        <CandlestickChart className="h-3 w-3 text-accent" />
        {post.trade_date && <span className="text-muted">{formatDate(post.trade_date)}</span>}
        <span className="font-semibold">{post.trade_asset}</span>
        <span>{SIDE_LABELS[post.trade_side]}</span>
        <span className="text-muted">{resultLabel(post.trade_result)}</span>
        {post.trade_rr !== null && <span className={`font-semibold tabular-nums ${valueTone(post.trade_rr)}`}>{formatSigned(post.trade_rr, 'R')}</span>}
      </span>
    );
  }
  if (!post.trade_date) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-3 px-2.5 py-0.5 text-[11px] text-muted">
      <CalendarDays className="h-3 w-3" /> {i18n.t('social.tradingDay', { tradeDate: formatDate(post.trade_date) })}
    </span>
  );
}
