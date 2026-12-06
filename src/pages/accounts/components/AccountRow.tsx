import type { AccountTransaction, TradingAccount } from '../../../types/account';
import type { Trade } from '../../../types/trade';
import { MARKET_TYPES } from '../../../constants/options';
import { marketTypeLabel, type MarketType } from '../../../i18n/labels';
import { formatNumber, formatPercent, formatSigned, valueTone } from '../../../utils/format';
import { summarizeAccount } from './accountBalance';
import { i18n } from '../../../i18n';

interface AccountRowProps {
  account: TradingAccount;
  transactions: AccountTransaction[];
  trades: Trade[];
  onEdit: () => void;
}

export function AccountRow({ account, transactions, trades, onEdit }: AccountRowProps) {
  const summary = summarizeAccount(account, transactions, trades);
  const marketLabel = (MARKET_TYPES as readonly string[]).includes(account.market_type) ? marketTypeLabel(account.market_type as MarketType) : account.market_type;

  return (
    <tr className={`border-b border-border/50 ${account.is_active ? '' : 'opacity-50'}`}>
      <td className="py-2 pr-3">
        <p className="font-medium">{account.name}</p>
        <p className="text-xs text-muted">{account.broker ?? '—'} · {account.currency}</p>
      </td>
      <td className="py-2 pr-3">{marketLabel}</td>
      <td className="py-2 pr-3 text-right">{formatNumber(account.initial_balance)}</td>
      <td className="py-2 pr-3 text-right text-xs">
        <span className="text-profit">+{formatNumber(summary.deposits)}</span> / <span className="text-loss">-{formatNumber(summary.withdrawals)}</span>
      </td>
      <td className={`py-2 pr-3 text-right ${valueTone(summary.realizedPnl)}`}>
        {formatSigned(summary.realizedPnl)}
        <span className="block text-xs">{formatPercent(summary.returnPercent)}</span>
      </td>
      <td className="py-2 pr-3 text-right font-semibold">{formatNumber(summary.balance)}</td>
      <td className="py-2 text-right">
        <button className="text-xs text-accent hover:underline" onClick={onEdit}>{i18n.t('accounts.edit')}</button>
      </td>
    </tr>
  );
}
