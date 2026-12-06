import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Ban } from '../../../types/security';
import { Card } from '../../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { useBans } from '../../../hooks/useSecurity';
import { formatDateTime } from '../../../utils/format';
import { UnbanModal } from './UnbanModal';

type View = 'active' | 'history';

function isActive(ban: Ban, now: number): boolean {
  return !ban.revoked_at && (!ban.expires_at || new Date(ban.expires_at).getTime() > now);
}

function statusOf(ban: Ban, now: number): { label: string; className: string } {
  if (ban.revoked_at) return { label: 'Đã gỡ', className: 'bg-profit/15 text-profit' };
  if (!isActive(ban, now)) return { label: 'Hết hạn', className: 'bg-surface-3 text-muted' };
  return { label: 'Đang hiệu lực', className: 'bg-loss/15 text-loss' };
}

export function BansTable() {
  const { data: bans = [], isLoading, error, refetch } = useBans();
  const [view, setView] = useState<View>('active');
  const [unbanning, setUnbanning] = useState<Ban | null>(null);
  const now = Date.now();
  const rows = useMemo(() => (view === 'active' ? bans.filter((ban) => isActive(ban, now)) : bans), [bans, view, now]);

  return (
    <Card
      title="Danh sách ban"
      actions={
        <div className="inline-flex rounded-full bg-surface-2 p-1">
          {(['active', 'history'] as View[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setView(item)}
              className={`relative rounded-full px-3 py-1 text-xs transition-colors ${view === item ? 'text-on-accent' : 'text-muted hover:text-text'}`}
            >
              {view === item && <motion.span layoutId="bans-view" className="absolute inset-0 rounded-full bg-accent" />}
              <span className="relative">{item === 'active' ? 'Đang hiệu lực' : 'Lịch sử'}</span>
            </button>
          ))}
        </div>
      }
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && rows.length === 0 && <EmptyState message={view === 'active' ? 'Không có ban nào đang hiệu lực.' : 'Chưa có lịch sử ban.'} />}
      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted">
              <tr className="border-b border-border">
                <th className="py-2 pr-3 font-medium">Đối tượng</th>
                <th className="py-2 pr-3 font-medium">Lý do</th>
                <th className="py-2 pr-3 font-medium">Nguồn</th>
                <th className="py-2 pr-3 font-medium">Thời gian</th>
                <th className="py-2 pr-3 font-medium">Trạng thái</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((ban) => {
                const status = statusOf(ban, now);
                return (
                  <tr key={ban.id} className="border-b border-border/50 align-top">
                    <td className="py-2 pr-3">
                      <p className="font-medium">{ban.target_type === 'ip' ? ban.ip : ban.user_email}</p>
                      <p className="text-[11px] text-muted">{ban.target_type === 'ip' ? 'IP' : 'Tài khoản'}</p>
                    </td>
                    <td className="max-w-[260px] py-2 pr-3">
                      <p>{ban.reason}</p>
                      {ban.revoke_reason && <p className="mt-1 text-[11px] text-profit">Gỡ: {ban.revoke_reason}</p>}
                    </td>
                    <td className="py-2 pr-3 text-xs">{ban.source === 'auto' ? 'Tự động' : 'Admin'}</td>
                    <td className="whitespace-nowrap py-2 pr-3 text-xs text-muted">
                      <p>Từ {formatDateTime(ban.created_at)}</p>
                      <p>{ban.expires_at ? `Đến ${formatDateTime(ban.expires_at)}` : 'Vĩnh viễn'}</p>
                      {ban.revoked_at && <p className="text-profit">Gỡ {formatDateTime(ban.revoked_at)}</p>}
                    </td>
                    <td className="py-2 pr-3">
                      <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${status.className}`}>{status.label}</span>
                    </td>
                    <td className="py-2 text-right">
                      {isActive(ban, now) && (
                        <button className="text-xs text-accent hover:underline" onClick={() => setUnbanning(ban)}>Gỡ ban</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <AnimatePresence>{unbanning && <UnbanModal ban={unbanning} onClose={() => setUnbanning(null)} />}</AnimatePresence>
    </Card>
  );
}
