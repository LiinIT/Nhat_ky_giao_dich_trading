import { useMemo, useState } from 'react';
import { CheckCircle2, Trash2 } from 'lucide-react';
import type { Trade } from '../../../types/trade';
import { Modal } from '../../../components/Modal';
import { SideBadge } from '../../../components/Badges';
import { useDeleteTrades } from '../../../hooks/useTrades';
import { findDuplicateGroups } from '../../../utils/tradeDedupe';
import { formatDateTime, formatPrice } from '../../../utils/format';

const MAX_VISIBLE_GROUPS = 30;

export function DedupeModal({ trades, onClose }: { trades: Trade[]; onClose: () => void }) {
  const groups = useMemo(() => findDuplicateGroups(trades), [trades]);
  const toRemove = useMemo(() => groups.flatMap((group) => group.remove), [groups]);
  const deleteTrades = useDeleteTrades();
  const [isConfirming, setIsConfirming] = useState(false);

  const handleDelete = () => deleteTrades.mutate(toRemove, { onSuccess: onClose });

  return (
    <Modal
      title="Dọn lệnh trùng"
      onClose={onClose}
      footer={
        groups.length === 0 ? (
          <button className="btn-primary" onClick={onClose}>Đóng</button>
        ) : (
          <>
            {deleteTrades.error && <p className="mr-auto self-center text-sm text-loss">{deleteTrades.error.message}</p>}
            {isConfirming ? (
              <>
                <span className="mr-auto self-center text-sm text-loss">Xoá vĩnh viễn {toRemove.length} lệnh? Không thể hoàn tác.</span>
                <button className="btn-ghost" onClick={() => setIsConfirming(false)}>Không</button>
                <button className="btn-danger" onClick={handleDelete} disabled={deleteTrades.isPending}>
                  <Trash2 className="h-4 w-4" /> Xoá
                </button>
              </>
            ) : (
              <>
                <button className="btn-ghost" onClick={onClose}>Huỷ</button>
                <button className="btn-danger" onClick={() => setIsConfirming(true)}>
                  <Trash2 className="h-4 w-4" /> Xoá {toRemove.length} lệnh trùng
                </button>
              </>
            )}
          </>
        )
      }
    >
      {groups.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-profit">
          <CheckCircle2 className="h-4 w-4" /> Không có lệnh trùng trong {trades.length} lệnh đang xem.
        </p>
      ) : (
        <div className="space-y-3 text-sm">
          <p className="text-muted">
            Tìm thấy <b className="text-text">{groups.length}</b> nhóm trùng (cùng tài khoản, tài sản, BUY/SELL, giờ vào lệnh lệch ≤ 2 phút, cùng entry —
            hoặc cùng ticket MT5). Mỗi nhóm giữ lại bản đầy đủ thông tin nhất.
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
                  <span className="text-profit">Giữ 1</span> · <span className="text-loss">xoá {group.remove.length}</span>
                  {group.keep.needs_review ? '' : ' · bản giữ lại đã có ghi chép đầy đủ'}
                </p>
              </li>
            ))}
          </ul>
          {groups.length > MAX_VISIBLE_GROUPS && <p className="text-xs text-muted">… và {groups.length - MAX_VISIBLE_GROUPS} nhóm khác</p>}
        </div>
      )}
    </Modal>
  );
}
