import { displayValue } from '../i18n/valueLabels';
import { SIDE_LABELS } from '../constants/options';
import { biasLabel, exitTypeLabel, resultLabel } from '../i18n/labels';
import { Check, type LucideIcon, MoveRight, TrendingDown, TrendingUp } from 'lucide-react';
import type { ExitType, TradeResult, TradeSide } from '../types/trade';
import type { Bias } from '../types/news';

const RESULT_STYLES: Record<TradeResult, string> = {
  win: 'bg-profit/15 text-profit',
  loss: 'bg-loss/15 text-loss',
  breakeven: 'bg-muted/15 text-muted',
  open: 'bg-accent/15 text-accent',
};

const BIAS_STYLES: Record<Bias, string> = {
  bullish: 'bg-profit/15 text-profit',
  bearish: 'bg-loss/15 text-loss',
  neutral: 'bg-muted/15 text-muted',
};

const PILL = 'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap';

export function ResultBadge({ result }: { result: TradeResult }) {
  return <span className={`${PILL} ${RESULT_STYLES[result]}`}>{resultLabel(result)}</span>;
}

export function SideBadge({ side }: { side: TradeSide }) {
  const style = side === 'buy' ? 'text-profit' : 'text-loss';
  return <span className={`text-xs font-bold ${style}`}>{SIDE_LABELS[side]}</span>;
}

export function BiasBadge({ bias }: { bias: Bias }) {
  return <span className={`${PILL} ${BIAS_STYLES[bias]}`}>{biasLabel(bias)}</span>;
}

export function CheckMark({ value }: { value: boolean }) {
  return value ? <Check className="inline h-4 w-4 text-profit" /> : <span className="text-muted">—</span>;
}

const TREND_ICONS: [RegExp, LucideIcon, string][] = [
  [/tăng|up|bull/i, TrendingUp, 'text-profit'],
  [/giảm|down|bear/i, TrendingDown, 'text-loss'],
];

export function TrendCell({ timeframe, trend }: { timeframe: string | null; trend: string | null }) {
  if (!trend) return <span className="text-muted">—</span>;
  const [, TrendIcon, tone] = TREND_ICONS.find(([pattern]) => pattern.test(trend)) ?? [null, MoveRight, 'text-muted'];
  return (
    <span className="inline-flex items-center gap-1.5">
      {timeframe && <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[11px] text-muted">{timeframe}</span>}
      <TrendIcon className={`h-3.5 w-3.5 ${tone}`} />
      {displayValue(trend)}
    </span>
  );
}

const EXIT_TYPE_STYLES: Record<ExitType, string> = {
  tp: 'bg-profit/15 text-profit',
  trailing_stop: 'bg-profit/10 text-profit',
  early_profit: 'bg-warn/15 text-warn',
  breakeven: 'bg-muted/15 text-muted',
  early_cut: 'bg-tertiary/15 text-tertiary',
  sl: 'bg-loss/15 text-loss',
};

export function ExitTypeBadge({ exitType }: { exitType: ExitType | null }) {
  if (!exitType) return <span className="text-muted">—</span>;
  return <span className={`${PILL} ${EXIT_TYPE_STYLES[exitType]}`}>{exitTypeLabel(exitType)}</span>;
}
