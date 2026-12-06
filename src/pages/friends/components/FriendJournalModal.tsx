import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FriendshipRow } from '../../../types/friends';
import { Modal } from '../../../components/Modal';
import { ExitTypeBadge, ResultBadge, SideBadge } from '../../../components/Badges';
import { EntryReasons } from '../../../components/EntryReasons';
import { ErrorState, LoadingState, EmptyState } from '../../../components/StateViews';
import { useSharedTrades } from '../../../hooks/useFriends';
import { computeStats } from '../../../utils/stats';
import { disciplineScore } from '../../../utils/discipline';
import { personLabel, sharedToTrade } from '../../../utils/sharedTrades';
import { formatDateTime, formatPercent, formatPrice, formatSigned, valueTone } from '../../../utils/format';

const JOURNAL_LIMIT = 200;

export function FriendJournalModal({ friend, onClose }: { friend: FriendshipRow; onClose: () => void }) {
  const ownerIds = useMemo(() => [friend.other_id], [friend.other_id]);
  const { data: shared = [], isLoading, error, refetch } = useSharedTrades(ownerIds, null, JOURNAL_LIMIT);
  const trades = useMemo(() => shared.map(sharedToTrade), [shared]);
  const stats = useMemo(() => computeStats(trades), [trades]);
  const discipline = useMemo(() => disciplineScore(trades), [trades]);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <Modal wide title={`Nhật ký của ${personLabel(friend)}`} onClose={onClose}>
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
            {[
              ['Số lệnh', String(stats.totalTrades), 'text-text'],
              ['Win rate', formatPercent(stats.winRate), 'text-text'],
              ['Tổng R', formatSigned(stats.totalR, 'R'), valueTone(stats.totalR)],
              ['Điểm kỷ luật', discipline ? String(discipline.score) : '—', 'text-text'],
            ].map(([label, value, tone]) => (
              <div key={label} className="rounded-xl bg-surface-2/60 p-2">
                <p className="text-[10px] text-muted">{label}</p>
                <p className={`font-semibold tabular-nums ${tone}`}>{value}</p>
              </div>
            ))}
          </div>
          {trades.length === 0 ? (
            <EmptyState message="Chưa có lệnh nào được chia sẻ." />
          ) : (
            <ul className="space-y-2">
              {trades.map((trade) => {
                const isOpen = openId === trade.id;
                return (
                  <li key={trade.id} className="rounded-2xl bg-surface-2/50">
                    <button type="button" onClick={() => setOpenId(isOpen ? null : trade.id)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm">
                      <span className="w-24 shrink-0 text-xs text-muted">{formatDateTime(trade.traded_at)}</span>
                      <span className="w-20 font-semibold">{trade.asset}</span>
                      <SideBadge side={trade.side} />
                      <span className="hidden text-xs text-muted sm:inline">{trade.timeframe}</span>
                      <span className="hidden sm:inline"><ExitTypeBadge exitType={trade.exit_type} /></span>
                      <span className="ml-auto flex items-center gap-2">
                        <span className={`font-semibold ${valueTone(trade.rr_achieved)}`}>{trade.rr_achieved === null ? '-R' : formatSigned(trade.rr_achieved, 'R')}</span>
                        <ResultBadge result={trade.result} />
                        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="space-y-2 px-3 pb-3">
                        <EntryReasons trade={trade} />
                        <p className="text-xs text-muted">
                          Entry {formatPrice(trade.entry)} · SL {formatPrice(trade.stop_loss)} · TP {formatPrice(trade.take_profit)}
                          {trade.exit_price !== null && ` · Thoát ${formatPrice(trade.exit_price)}`}
                          {trade.psychology && ` · Tâm lý: ${trade.psychology}`}
                        </p>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          <p className="mt-3 text-[11px] text-muted">Chỉ đọc. Không hiển thị số tiền, vốn, tài khoản, ghi chú và ảnh của bạn bè.</p>
        </>
      )}
    </Modal>
  );
}
