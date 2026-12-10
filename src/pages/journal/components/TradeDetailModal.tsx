import { useState } from 'react';
import type { Trade } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { ResultBadge, SideBadge } from '../../../components/Badges';
import { TradeOutcome } from '../../../components/TradeOutcome';
import { EntryReasons } from '../../../components/EntryReasons';
import { useAccounts } from '../../../hooks/useAccounts';
import { useDeleteTrade } from '../../../hooks/useTrades';
import { formatDateTime, formatSigned, valueTone } from '../../../utils/format';
import { buildTradeDetailFields } from './tradeDetailFields';
import { TradeDetailItem } from './TradeDetailItem';
import { TradeScreenshot } from '../../../components/TradeScreenshot';
import { i18n } from '../../../i18n';

interface TradeDetailModalProps {
  trade: Trade;
  onClose: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
}

export function TradeDetailModal({ trade, onClose, onEdit, onDuplicate }: TradeDetailModalProps) {
  const { data: accounts = [] } = useAccounts();
  const deleteTrade = useDeleteTrade();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const accountName = accounts.find((account) => account.id === trade.account_id)?.name;
  const screenshotPath = trade.screenshot_path;
  const fields = buildTradeDetailFields(trade, accountName);
  const hasEntryReasons = trade.entry_factors.length > 0 || Boolean(trade.volatility_pattern || trade.trend_large || trade.trend_small);

  const handleDelete = () => deleteTrade.mutate(trade, { onSuccess: onClose });

  return (
    <Modal
      wide
      defaultMaximized={Boolean(screenshotPath)}
      title={`${trade.asset} · ${formatDateTime(trade.traded_at)}`}
      onClose={onClose}
      footer={
        isConfirmingDelete ? (
          <>
            <span className="mr-auto self-center text-sm text-loss">{i18n.t('journal.permanentlyDeleteTrade')}</span>
            <button className="btn-ghost" onClick={() => setIsConfirmingDelete(false)}>{i18n.t('journal.no')}</button>
            <button className="btn-danger" onClick={handleDelete} disabled={deleteTrade.isPending}>{i18n.t('journal.delete')}</button>
          </>
        ) : (
          <>
            <button className="btn-danger mr-auto" onClick={() => setIsConfirmingDelete(true)}>{i18n.t('journal.delete')}</button>
            <button className="btn-ghost" onClick={onDuplicate}>{i18n.t('journal.duplicate')}</button>
            <button className="btn-primary" onClick={onEdit}>{i18n.t('journal.edit')}</button>
          </>
        )
      }
    >
      <div className={screenshotPath ? 'grid gap-5 md:grid-cols-2' : undefined}>
        {screenshotPath && (
          <div className="md:sticky md:top-0 md:self-start">
            <TradeScreenshot path={screenshotPath} />
          </div>
        )}
        <div className="min-w-0">
          {trade.needs_review && (
            <p className="mb-3 rounded-2xl bg-warn/10 px-3 py-2 text-xs text-warn">
              {i18n.t('journal.tradeImportedFromMt5')}{trade.external_ticket ? ` (#${trade.external_ticket})` : ''} {i18n.t('journal.clickEditFillDetails')}
            </p>
          )}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <SideBadge side={trade.side} />
            <ResultBadge result={trade.result} />
            <TradeOutcome trade={trade} className="text-lg font-semibold" />
            {trade.pnl !== null && <span className={valueTone(trade.pnl)}>{formatSigned(trade.pnl)}</span>}
          </div>

          {hasEntryReasons && (
            <div className="mb-4">
              <EntryReasons trade={trade} />
            </div>
          )}

          {fields.length > 0 && (
            <dl className={`grid grid-cols-2 gap-4 ${screenshotPath ? 'lg:grid-cols-3' : 'md:grid-cols-4'}`}>
              {fields.map((field) => (
                <TradeDetailItem key={field.label} label={field.label} isWide={field.isWide}>
                  {field.content}
                </TradeDetailItem>
              ))}
            </dl>
          )}

          {trade.note && (
            <div className="mt-4">
              <p className="text-xs text-muted">{i18n.t('journal.note')}</p>
              <p className="mt-1 whitespace-pre-wrap rounded-md bg-surface-2 p-3 text-sm">{trade.note}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
