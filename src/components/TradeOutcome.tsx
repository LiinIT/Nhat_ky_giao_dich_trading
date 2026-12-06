import { useTranslation } from 'react-i18next';
import type { Trade } from '../types/trade';
import { useAccounts } from '../hooks/useAccounts';
import { formatSigned, formatSignedMoney, valueTone } from '../utils/format';

interface TradeOutcomeProps {
  trade: Pick<Trade, 'rr_achieved' | 'pnl' | 'account_id'>;
  className?: string;
}

export function TradeOutcome({ trade, className = 'font-medium' }: TradeOutcomeProps) {
  const { t } = useTranslation();
  const { data: accounts = [] } = useAccounts();
  const hasR = trade.rr_achieved !== null;
  const rLabel = hasR ? formatSigned(trade.rr_achieved, 'R') : '-R';

  if (trade.pnl === null) {
    return hasR ? <span className={`${className} ${valueTone(trade.rr_achieved)}`}>{rLabel}</span> : <span className="text-muted">—</span>;
  }

  const currency = accounts.find((account) => account.id === trade.account_id)?.currency ?? 'USD';
  return (
    <span className={`${className} whitespace-nowrap ${valueTone(trade.pnl)}`} title={hasR ? undefined : t('rrUnknown')}>
      {formatSignedMoney(trade.pnl, currency)} <span className={hasR ? 'opacity-80' : 'text-warn'}>({rLabel})</span>
    </span>
  );
}
