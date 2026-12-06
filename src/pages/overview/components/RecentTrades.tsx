import type { Trade } from '../../../types/trade';
import { ResultBadge, SideBadge } from '../../../components/Badges';
import { formatDate, formatSigned, valueTone } from '../../../utils/format';

export function RecentTrades({ trades }: { trades: Trade[] }) {
  return (
    <ul className="divide-y divide-border/60">
      {trades.map((trade) => (
        <li key={trade.id} className="flex items-center gap-3 py-2 text-sm">
          <span className="w-20 text-muted">{formatDate(trade.traded_at)}</span>
          <span className="w-24 font-medium">{trade.asset}</span>
          <SideBadge side={trade.side} />
          <span className="text-muted">{trade.timeframe ?? ''}</span>
          <span className="ml-auto flex items-center gap-3">
            <span className={valueTone(trade.rr_achieved)}>{formatSigned(trade.rr_achieved, 'R')}</span>
            <ResultBadge result={trade.result} />
          </span>
        </li>
      ))}
    </ul>
  );
}
