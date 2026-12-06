import type { Trade } from '../types/trade';
import { useAccounts } from '../hooks/useAccounts';
import { formatSigned, formatSignedMoney, valueTone } from '../utils/format';

interface TradeOutcomeProps {
  trade: Pick<Trade, 'rr_achieved' | 'pnl' | 'account_id'>;
  className?: string;
}

export function TradeOutcome({ trade, className = 'font-medium' }: TradeOutcomeProps) {
  const { data: accounts = [] } = useAccounts();

  if (trade.rr_achieved !== null) {
    return <span className={`${className} ${valueTone(trade.rr_achieved)}`}>{formatSigned(trade.rr_achieved, 'R')}</span>;
  }
  if (trade.pnl === null) return <span className="text-muted">—</span>;

  const currency = accounts.find((account) => account.id === trade.account_id)?.currency ?? 'USD';
  return (
    <span className={`${className} ${valueTone(trade.pnl)}`} title="Chưa tính được R — hiển thị lãi/lỗ theo tiền">
      {formatSignedMoney(trade.pnl, currency)}
    </span>
  );
}
