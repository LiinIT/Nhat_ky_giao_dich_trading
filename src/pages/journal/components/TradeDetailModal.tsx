import { useState, type ReactNode } from 'react';
import type { Trade } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { CheckMark, ExitTypeBadge, ResultBadge, SideBadge, TrendCell } from '../../../components/Badges';
import { formatHolding, holdingMinutes } from '../../../utils/exitAnalysis';
import { TradeOutcome } from '../../../components/TradeOutcome';
import { EntryReasons } from '../../../components/EntryReasons';
import { useAccounts } from '../../../hooks/useAccounts';
import { useDeleteTrade } from '../../../hooks/useTrades';
import { formatDateTime, formatNumber, formatPrice, formatSigned, valueTone } from '../../../utils/format';
import { TradeScreenshot } from './TradeScreenshot';

interface TradeDetailModalProps {
  trade: Trade;
  onClose: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
}

function DetailItem({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm">{children ?? '—'}</dd>
    </div>
  );
}

export function TradeDetailModal({ trade, onClose, onEdit, onDuplicate }: TradeDetailModalProps) {
  const { data: accounts = [] } = useAccounts();
  const deleteTrade = useDeleteTrade();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const accountName = accounts.find((account) => account.id === trade.account_id)?.name;
  const screenshotPath = trade.screenshot_path;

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
            <span className="mr-auto self-center text-sm text-loss">Xoá vĩnh viễn lệnh này?</span>
            <button className="btn-ghost" onClick={() => setIsConfirmingDelete(false)}>Không</button>
            <button className="btn-danger" onClick={handleDelete} disabled={deleteTrade.isPending}>Xoá</button>
          </>
        ) : (
          <>
            <button className="btn-danger mr-auto" onClick={() => setIsConfirmingDelete(true)}>Xoá</button>
            <button className="btn-ghost" onClick={onDuplicate}>Nhân bản</button>
            <button className="btn-primary" onClick={onEdit}>Sửa</button>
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
              Lệnh nhập từ MT5{trade.external_ticket ? ` (#${trade.external_ticket})` : ''} — bấm Sửa để bổ sung thông tin. Lưu xong sẽ bỏ đánh dấu.
            </p>
          )}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <SideBadge side={trade.side} />
            <ResultBadge result={trade.result} />
            <TradeOutcome trade={trade} className="text-lg font-semibold" />
            {trade.pnl !== null && <span className={valueTone(trade.pnl)}>{formatSigned(trade.pnl)}</span>}
          </div>

          <div className="mb-4">
            <EntryReasons trade={trade} />
          </div>

          <dl className={`grid grid-cols-2 gap-4 ${screenshotPath ? 'lg:grid-cols-3' : 'md:grid-cols-4'}`}>
            <DetailItem label="Tài khoản">{accountName}</DetailItem>
            <DetailItem label="TF">{trade.timeframe}</DetailItem>
            <DetailItem label="Entry">{formatPrice(trade.entry)}</DetailItem>
            <DetailItem label="SL / TP">{`${formatPrice(trade.stop_loss)} / ${formatPrice(trade.take_profit)}`}</DetailItem>
            <DetailItem label="Thoát lệnh"><ExitTypeBadge exitType={trade.exit_type} /></DetailItem>
            <DetailItem label="Giá thoát">{formatPrice(trade.exit_price)}</DetailItem>
            <DetailItem label="Thời gian đóng">{formatDateTime(trade.closed_at)}</DetailItem>
            <DetailItem label="Thời gian giữ lệnh">{formatHolding(holdingMinutes(trade.traded_at, trade.closed_at))}</DetailItem>
            <DetailItem label="Xu hướng khung nhỏ"><TrendCell timeframe={trade.trend_small_tf} trend={trade.trend_small} /></DetailItem>
            <DetailItem label="Xu hướng khung lớn"><TrendCell timeframe={trade.trend_large_tf} trend={trade.trend_large} /></DetailItem>
            <DetailItem label="Mô hình biến động">{trade.volatility_pattern}</DetailItem>
            <DetailItem label="Tâm lý">{trade.psychology}</DetailItem>
            <DetailItem label="Setup tiêu chuẩn"><CheckMark value={trade.is_standard_setup} /></DetailItem>
            <DetailItem label="Risk/Reward">{trade.risk_reward === null ? '—' : `1:${formatNumber(trade.risk_reward)}`}</DetailItem>
            <DetailItem label="R:R đạt">{trade.rr_achieved === null ? <span className="text-warn">Chưa tính được</span> : formatSigned(trade.rr_achieved, 'R')}</DetailItem>
            <DetailItem label="2R"><CheckMark value={trade.hit_2r} /></DetailItem>
            <DetailItem label="3R"><CheckMark value={trade.hit_3r} /></DetailItem>
            <DetailItem label="1,5R kéo entry"><CheckMark value={trade.moved_entry_at_1_5r} /></DetailItem>
            <DetailItem label="MAE / MFE">{`${formatNumber(trade.mae_r)}R / ${formatNumber(trade.mfe_r)}R`}</DetailItem>
            <DetailItem label="Quy tắc tuân thủ">{trade.rules_total ? `${trade.rules_followed.length}/${trade.rules_total}` : '—'}</DetailItem>
            <DetailItem label="Theo tin"><CheckMark value={trade.is_news_trade} /></DetailItem>
            <DetailItem label={`Yếu tố vào lệnh (${trade.entry_factors.length})`} className="col-span-full">
              {trade.entry_factors.length > 0 ? (
                <ul className="list-disc space-y-0.5 pl-5 marker:text-tertiary sm:columns-2 sm:gap-6">
                  {trade.entry_factors.map((factor) => (
                    <li key={factor} className="break-inside-avoid">{factor}</li>
                  ))}
                </ul>
              ) : (
                '—'
              )}
            </DetailItem>
          </dl>

          {trade.note && (
            <div className="mt-4">
              <p className="text-xs text-muted">Ghi chú</p>
              <p className="mt-1 whitespace-pre-wrap rounded-md bg-surface-2 p-3 text-sm">{trade.note}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
