import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { useAccounts } from '../../../hooks/useAccounts';
import { Card } from '../../../components/Card';
import { ResultBadge, SideBadge } from '../../../components/Badges';
import { EmptyState } from '../../../components/StateViews';
import { formatDateTime, formatPrice } from '../../../utils/format';
import { TradeOutcome } from '../../../components/TradeOutcome';

interface RecentTradesProps {
  trades: Trade[];
  onSelect: (trade: Trade) => void;
  className?: string;
}

export function RecentTrades({ trades, onSelect, className = '' }: RecentTradesProps) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const accountNameById = new Map(accounts.map((account) => [account.id, account.name]));

  return (
    <Card
      className={className}
      title={t('overview.recentTitle')}
      actions={
        <Link to="/journal" className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
          {t('overview.journalLink')} <ArrowRight className="h-3 w-3" />
        </Link>
      }
    >
      {trades.length === 0 ? (
        <EmptyState message={t('overview.noRecent')} />
      ) : (
        <ul className="space-y-2">
          {trades.map((trade) => (
            <li key={trade.id}>
              <button
                type="button"
                onClick={() => onSelect(trade)}
                className="group flex w-full items-center gap-3 rounded-2xl bg-surface-2/50 px-3 py-2.5 text-left text-sm transition-colors hover:bg-surface-3 focus-visible:outline-2 focus-visible:outline-accent"
              >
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
                  <TradeOutcome trade={trade} className="font-semibold" />
                  <ResultBadge result={trade.result} />
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-text" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
