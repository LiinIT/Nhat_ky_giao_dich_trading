import type { TradeStats } from '../../../utils/stats';
import { formatValue, pickValue, type DisplayUnit } from '../../../utils/displayUnit';
import { toPercent } from '../../../utils/capital';
import { StatCard } from '../../../components/StatCard';
import { formatNumber, formatPercent, formatSigned, formatSignedMoney, valueTone } from '../../../utils/format';

interface OverviewStatsProps {
  stats: TradeStats;
  unit: DisplayUnit;
  currency: string;
  capital: number;
}

const UNIT_LABELS: Record<DisplayUnit, { total: string; average: string }> = {
  R: { total: 'Tổng R', average: 'R trung bình' },
  money: { total: 'Tổng lãi/lỗ', average: 'TB mỗi lệnh' },
  percent: { total: 'Tăng trưởng vốn', average: 'TB mỗi lệnh (%)' },
};

export function OverviewStats({ stats, unit, currency, capital }: OverviewStatsProps) {
  const value = (r: number, money: number) => pickValue(r, money, unit, capital);
  const format = (amount: number) => formatValue(amount, unit, currency);
  const total = value(stats.totalR, stats.totalPnl);
  const average = value(stats.averageR, stats.averagePnl);
  const maxDrawdown = value(stats.maxDrawdownR, stats.maxDrawdownPnl);
  const currentDrawdown = value(stats.currentDrawdownR, stats.currentDrawdownPnl);
  const profitFactor = unit === 'R' ? stats.profitFactor : stats.profitFactorPnl;
  const percentHint = (money: number) => (unit === 'money' && capital > 0 ? `${formatSigned(toPercent(money, capital), '%')} vốn` : undefined);
  const referenceIsMoney = unit === 'R';

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
      <StatCard label="Tổng lệnh" value={String(stats.totalTrades)} hint={`${stats.closedTrades} đã đóng`} />
      <StatCard label="Win rate" value={formatPercent(stats.winRate)} hint={`${stats.wins}W / ${stats.losses}L / ${stats.breakevens}BE`} />
      <StatCard label={UNIT_LABELS[unit].total} value={format(total)} tone={valueTone(total)} hint={percentHint(stats.totalPnl)} />
      <StatCard label={UNIT_LABELS[unit].average} value={format(average)} tone={valueTone(average)} hint={percentHint(stats.averagePnl) ?? 'Expectancy / lệnh'} />
      <StatCard label="Profit factor" value={profitFactor === null ? '∞' : formatNumber(profitFactor)} />
      <StatCard label="Max drawdown" value={format(maxDrawdown)} tone="text-loss" hint={`Hiện tại ${format(currentDrawdown)}`} />
      <StatCard
        label={referenceIsMoney ? 'PnL' : 'Tổng R'}
        value={referenceIsMoney ? formatSignedMoney(stats.totalPnl, currency) : formatSigned(stats.totalR, 'R')}
        tone={valueTone(referenceIsMoney ? stats.totalPnl : stats.totalR)}
        hint={referenceIsMoney && capital > 0 ? `${formatSigned(toPercent(stats.totalPnl, capital), '%')} vốn` : 'Tham chiếu'}
      />
      <StatCard label="Chuỗi dài nhất" value={`${stats.longestWinStreak}W · ${stats.longestLossStreak}L`} hint={`Đúng setup ${formatPercent(stats.standardSetupRate)}`} />
    </div>
  );
}
