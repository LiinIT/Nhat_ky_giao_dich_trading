import { BIAS_LABELS, RESULT_LABELS, SIDE_LABELS } from '../constants/options';
import type { TradeResult, TradeSide } from '../types/trade';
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

const PILL = 'inline-block rounded px-2 py-0.5 text-xs font-medium whitespace-nowrap';

export function ResultBadge({ result }: { result: TradeResult }) {
  return <span className={`${PILL} ${RESULT_STYLES[result]}`}>{RESULT_LABELS[result]}</span>;
}

export function SideBadge({ side }: { side: TradeSide }) {
  const style = side === 'buy' ? 'text-profit' : 'text-loss';
  return <span className={`text-xs font-bold ${style}`}>{SIDE_LABELS[side]}</span>;
}

export function BiasBadge({ bias }: { bias: Bias }) {
  return <span className={`${PILL} ${BIAS_STYLES[bias]}`}>{BIAS_LABELS[bias]}</span>;
}

export function CheckMark({ value }: { value: boolean }) {
  return value ? <span className="text-profit">✓</span> : <span className="text-muted">—</span>;
}
