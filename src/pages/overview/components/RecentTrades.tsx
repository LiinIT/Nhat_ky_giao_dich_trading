import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { useAccounts } from '../../../hooks/useAccounts';
import { Card } from '../../../components/Card';
import { ResultBadge, SideBadge } from '../../../components/Badges';
import { EmptyState } from '../../../components/StateViews';
import { formatDateTime, formatPrice, formatSigned, valueTone } from '../../../utils/format';

export function RecentTrades({ trades }: { trades: Trade[] }) {
  const { data: accounts = [] } = useAccounts();
  const accountNameById = new Map(accounts.map((account) => [account.id, account.name]));

  return (
    <Card
      title="5 lệnh gần nhất"
      actions={
        <Link to="/journal" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
          Nhật ký <ArrowRight className="h-3 w-3" />
        </Link>
      }
    >
      {trades.length === 0 ? (
        <EmptyState message="Chưa có lệnh" />
      ) : (
        <ul className="space-y-2">
          {trades.map((trade) => (
            <li key={trade.id} className="flex items-center gap-3 rounded-2xl bg-surface-2/50 px-3 py-2.5 text-sm">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2">
                  <span className="font-semibold">{trade.asset}</span>
                  <SideBadge side={trade.side} />
                  {trade.timeframe && <span className="text-xs text-muted">{trade.timeframe}</span>}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted">
                  {formatDateTime(trade.traded_at)}
                  {trade.entry !== null && ` · Entry ${formatPrice(trade.entry)}`}
                  {trade.account_id && ` · ${accountNameById.get(trade.account_id) ?? ''}`}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`font-semibold ${valueTone(trade.rr_achieved)}`}>{formatSigned(trade.rr_achieved, 'R')}</span>
                <ResultBadge result={trade.result} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
