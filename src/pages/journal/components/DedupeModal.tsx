import { useMemo, useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { SideBadge } from '../../../components/Badges';
import { useDeleteTrades } from '../../../hooks/useTrades';
import { findDuplicateGroups } from '../../../utils/tradeDedupe';
import { formatDateTime, formatPrice } from '../../../utils/format';
import { i18n } from '../../../i18n';

const MAX_VISIBLE_GROUPS = 30;

export function DedupeModal({ trades, onClose }: { trades: Trade[]; onClose: () => void }) {
  const groups = useMemo(() => findDuplicateGroups(trades), [trades]);
  const toRemove = useMemo(() => groups.flatMap((group) => group.remove), [groups]);
  const deleteTrades = useDeleteTrades();
  const [isConfirming, setIsConfirming] = useState(false);

  const handleDelete = () => deleteTrades.mutate(toRemove, { onSuccess: onClose });

  return (
    <Modal
      title={i18n.t('journal.removeDuplicateTrades')}
      onClose={onClose}
      footer={
        groups.length === 0 ? (
          <button className="btn-primary" onClick={onClose}>{i18n.t('journal.close')}</button>
        ) : (
          <>
            {deleteTrades.error && <p className="mr-auto self-center text-sm text-loss">{deleteTrades.error.message}</p>}
            {isConfirming ? (
              <>
                <span className="mr-auto self-center text-sm text-loss">{i18n.t('journal.permanentlyDeleteTradesCannot', { count: toRemove.length })}</span>
                <button className="btn-ghost" onClick={() => setIsConfirming(false)}>{i18n.t('journal.no')}</button>
                <button className="btn-danger" onClick={handleDelete} disabled={deleteTrades.isPending}>
                  <Trash2 className="h-4 w-4" /> {i18n.t('journal.delete')}
                </button>
              </>
            ) : (
              <>
                <button className="btn-ghost" onClick={onClose}>{i18n.t('journal.cancel')}</button>
                <button className="btn-danger" onClick={() => setIsConfirming(true)}>
                  <Trash2 className="h-4 w-4" /> {i18n.t('journal.deleteDuplicateTrades', { count: toRemove.length })}
                </button>
              </>
            )}
          </>
        )
      }
    >
      {groups.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-profit">
          <CheckCircle2 className="h-4 w-4" /> {i18n.t('journal.noDuplicatesAmongTrades', { count: trades.length })}
        </p>
      ) : (
        <div className="space-y-3 text-sm">
          <p className="text-muted">
            {i18n.t('journal.found')} <b className="text-text">{groups.length}</b> {i18n.t('journal.duplicateGroupsSameAccount')}
            {i18n.t('journal.sameMt5TicketEach')}
          </p>
          <ul className="space-y-2">
            {groups.slice(0, MAX_VISIBLE_GROUPS).map((group) => (
              <li key={group.keep.id} className="rounded-2xl bg-surface-2/60 px-3 py-2">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{group.keep.asset}</span>
                  <SideBadge side={group.keep.side} />
                  <span className="text-xs text-muted">{formatDateTime(group.keep.traded_at)} · Entry {formatPrice(group.keep.entry)}</span>
                </p>
                <p className="mt-1 text-xs">
                  <span className="text-profit">{i18n.t('journal.keep1')}</span> · <span className="text-loss">{i18n.t('journal.delete2', { count: group.remove.length })}</span>
                  {group.keep.needs_review ? '' : i18n.t('journal.keptCopyAlreadyHas')}
                </p>
              </li>
            ))}
          </ul>
          {groups.length > MAX_VISIBLE_GROUPS && <p className="text-xs text-muted">{i18n.t('journal.moreGroups', { maxVisibleGroups: groups.length - MAX_VISIBLE_GROUPS })}</p>}
        </div>
      )}
    </Modal>
  );
}
