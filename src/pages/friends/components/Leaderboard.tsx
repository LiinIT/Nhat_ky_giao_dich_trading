import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Medal } from 'lucide-react';
import type { FriendshipRow } from '../../../types/friends';
import { Card } from '../../../components/Card';
import { EmptyState, ErrorState, LoadingState } from '../../../components/StateViews';
import { useSharedTrades } from '../../../hooks/useFriends';
import { useProfile } from '../../../hooks/useProfile';
import { useCurrentUser } from '../../../hooks/authContext';
import { computeStats } from '../../../utils/stats';
import { disciplineScore } from '../../../utils/discipline';
import { personLabel, sharedToTrade } from '../../../utils/sharedTrades';
import { formatPercent, formatSigned, valueTone } from '../../../utils/format';

type Metric = 'totalR' | 'winRate' | 'discipline';
const METRICS: { value: Metric; label: string }[] = [
  { value: 'totalR', label: 'Tổng R' },
  { value: 'winRate', label: 'Win rate' },
  { value: 'discipline', label: 'Kỷ luật' },
];
const MEDAL_COLORS = ['text-warn', 'text-muted', 'text-tertiary'];
const LEADERBOARD_LIMIT = 2000;

export function Leaderboard({ friendships }: { friendships: FriendshipRow[] }) {
  const user = useCurrentUser();
  const { data: profile } = useProfile();
  const [metric, setMetric] = useState<Metric>('totalR');
  const monthStart = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  }, []);
  const sharing = friendships.filter((item) => item.status === 'accepted' && item.share_with_friends);
  const ownerIds = useMemo(() => [user.id, ...sharing.map((item) => item.other_id)], [user.id, sharing]);
  const { data: shared = [], isLoading, error, refetch } = useSharedTrades(ownerIds, monthStart, LEADERBOARD_LIMIT);

  const rows = useMemo(() => {
    const people = [
      { id: user.id, label: `${profile?.display_name ?? 'Bạn'} (bạn)`, isMe: true },
      ...sharing.map((item) => ({ id: item.other_id, label: personLabel(item), isMe: false })),
    ];
    return people
      .map((person) => {
        const trades = shared.filter((trade) => trade.user_id === person.id).map(sharedToTrade);
        const stats = computeStats(trades);
        return { ...person, trades: stats.closedTrades, totalR: stats.totalR, winRate: stats.winRate, discipline: disciplineScore(trades)?.score ?? 0 };
      })
      .sort((a, b) => b[metric] - a[metric]);
  }, [shared, sharing, user.id, profile, metric]);

  return (
    <Card
      title={`Bảng xếp hạng tháng ${new Date().getMonth() + 1}`}
      actions={
        <div className="inline-flex rounded-full bg-surface-2 p-1">
          {METRICS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setMetric(item.value)}
              className={`relative rounded-full px-3 py-1 text-xs transition-colors ${metric === item.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
            >
              {metric === item.value && <motion.span layoutId="leaderboard-metric" className="absolute inset-0 rounded-full bg-accent" />}
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </div>
      }
    >
      {isLoading && <LoadingState />}
      {error && <ErrorState error={error} onRetry={refetch} />}
      {!isLoading && !error && rows.length <= 1 && <EmptyState message="Kết bạn để so tài cùng nhau. Chỉ bạn bè bật chia sẻ mới xuất hiện." />}
      {rows.length > 1 && (
        <ol className="space-y-2">
          {rows.map((row, index) => (
            <motion.li
              key={row.id}
              layout
              className={`grid grid-cols-[28px_minmax(0,1fr)_64px_52px] items-center gap-2 rounded-2xl px-3 py-2 text-sm sm:grid-cols-[32px_minmax(0,1fr)_repeat(4,minmax(0,72px))] ${row.isMe ? 'bg-accent/10 ring-1 ring-accent/40' : 'bg-surface-2/50'}`}
            >
              <span className="flex justify-center font-bold">
                {index < 3 ? <Medal className={`h-5 w-5 ${MEDAL_COLORS[index]}`} /> : index + 1}
              </span>
              <span className="truncate font-medium">{row.label}</span>
              <span className="hidden text-right text-xs text-muted sm:block">{row.trades} lệnh</span>
              <span className={`text-right font-semibold tabular-nums ${valueTone(row.totalR)}`}>{formatSigned(row.totalR, 'R')}</span>
              <span className="hidden text-right tabular-nums sm:block">{formatPercent(row.winRate)}</span>
              <span className="text-right tabular-nums">{row.discipline}<span className="text-[10px] text-muted">/100</span></span>
            </motion.li>
          ))}
        </ol>
      )}
      <p className="mt-3 text-[11px] text-muted">Tính trên lệnh đã đóng từ đầu tháng. Không dùng số tiền để xếp hạng.</p>
    </Card>
  );
}
