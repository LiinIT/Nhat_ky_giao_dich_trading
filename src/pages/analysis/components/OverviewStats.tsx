import type { TradeStats } from '../../../utils/stats';
import { StatCard } from '../../../components/StatCard';
import { formatNumber, formatPercent, formatSigned, valueTone } from '../../../utils/format';

export function OverviewStats({ stats }: { stats: TradeStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
      <StatCard label="Tổng lệnh" value={String(stats.totalTrades)} hint={`${stats.closedTrades} đã đóng`} />
      <StatCard label="Win rate" value={formatPercent(stats.winRate)} hint={`${stats.wins}W / ${stats.losses}L / ${stats.breakevens}BE`} />
      <StatCard label="Tổng R" value={formatSigned(stats.totalR, 'R')} tone={valueTone(stats.totalR)} />
      <StatCard label="R trung bình" value={formatSigned(stats.averageR, 'R')} tone={valueTone(stats.averageR)} hint="Expectancy / lệnh" />
      <StatCard label="Profit factor" value={stats.profitFactor === null ? '∞' : formatNumber(stats.profitFactor)} />
      <StatCard label="Max drawdown" value={formatSigned(stats.maxDrawdownR, 'R')} tone="text-loss" hint={`Hiện tại ${formatSigned(stats.currentDrawdownR, 'R')}`} />
      <StatCard label="PnL" value={formatSigned(stats.totalPnl)} tone={valueTone(stats.totalPnl)} hint="Theo số tiền đã nhập" />
      <StatCard label="Chuỗi dài nhất" value={`${stats.longestWinStreak}W · ${stats.longestLossStreak}L`} hint={`Đúng setup ${formatPercent(stats.standardSetupRate)}`} />
    </div>
  );
}
