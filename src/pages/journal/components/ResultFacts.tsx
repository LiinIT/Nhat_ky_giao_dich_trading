import { Check, Lock, PencilLine } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { useAccounts } from '../../../hooks/useAccounts';
import { ExitTypeBadge, ResultBadge } from '../../../components/Badges';
import { formatDateTime, formatPrice, formatSigned, formatSignedMoney, valueTone } from '../../../utils/format';
import { i18n } from '../../../i18n';

interface ResultFactsProps {
  trade: Trade;
  onEdit: () => void;
}

export function ResultFacts({ trade, onEdit }: ResultFactsProps) {
  const { data: accounts = [] } = useAccounts();
  const currency = accounts.find((account) => account.id === trade.account_id)?.currency ?? 'USD';
  const flags = [
    trade.hit_2r && i18n.t('journal.hit2r'),
    trade.hit_3r && i18n.t('journal.hit3r'),
    trade.moved_entry_at_1_5r && i18n.t('journal.slMovedEntry'),
  ].filter(Boolean) as string[];

  const facts = [
    { label: i18n.t('journal.result'), value: <ResultBadge result={trade.result} /> },
    { label: i18n.t('journal.exitType'), value: <ExitTypeBadge exitType={trade.exit_type} /> },
    { label: i18n.t('journal.exitPrice'), value: formatPrice(trade.exit_price) },
    { label: i18n.t('journal.closeTime'), value: formatDateTime(trade.closed_at) },
    { label: 'PnL', value: <span className={valueTone(trade.pnl)}>{formatSignedMoney(trade.pnl, currency)}</span> },
    {
      label: i18n.t('journal.rRAchieved'),
      value: trade.rr_achieved === null ? <span className="text-warn">{i18n.t('journal.unknown')}</span> : <span className={valueTone(trade.rr_achieved)}>{formatSigned(trade.rr_achieved, 'R')}</span>,
    },
  ];

  return (
    <div className="col-span-full rounded-2xl bg-surface-2/50 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Lock className="h-3.5 w-3.5" /> {i18n.t('journal.happenedFromMt5Report')}{trade.external_ticket ? ` #${trade.external_ticket}` : ''}
        </p>
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-xs text-accent hover:underline">
          <PencilLine className="h-3.5 w-3.5" /> {i18n.t('journal.edit')}
        </button>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label} className="min-w-0">
            <dt className="text-[11px] text-muted">{fact.label}</dt>
            <dd className="truncate font-medium tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {flags.length > 0 && (
        <p className="mt-2 flex flex-wrap gap-3 text-xs text-profit">
          {flags.map((flag) => (
            <span key={flag} className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5" /> {flag}</span>
          ))}
        </p>
      )}
    </div>
  );
}
