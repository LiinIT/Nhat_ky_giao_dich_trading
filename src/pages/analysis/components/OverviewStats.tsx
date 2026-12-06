import type { TradeStats } from '../../../utils/stats';
import { formatValue, pickValue, type DisplayUnit } from '../../../utils/displayUnit';
import { toPercent } from '../../../utils/capital';
import { StatCard } from '../../../components/StatCard';
import { formatNumber, formatPercent, formatSigned, formatSignedMoney, valueTone } from '../../../utils/format';
import { i18n } from '../../../i18n';

interface OverviewStatsProps {
  stats: TradeStats;
  unit: DisplayUnit;
  currency: string;
  capital: number;
}

const UNIT_LABELS: Record<DisplayUnit, { total: string; average: string }> = {
  R: { total: i18n.t('analysis.totalR'), average: i18n.t('analysis.averageR') },
  money: { total: i18n.t('analysis.totalPL'), average: i18n.t('analysis.avgPerTrade') },
  percent: { total: i18n.t('analysis.capitalGrowth'), average: i18n.t('analysis.avgPerTrade2') },
};

export function OverviewStats({ stats, unit, currency, capital }: OverviewStatsProps) {
  const value = (r: number, money: number) => pickValue(r, money, unit, capital);
  const format = (amount: number) => formatValue(amount, unit, currency);
  const total = value(stats.totalR, stats.totalPnl);
  const average = value(stats.averageR, stats.averagePnl);
  const maxDrawdown = value(stats.maxDrawdownR, stats.maxDrawdownPnl);
  const currentDrawdown = value(stats.currentDrawdownR, stats.currentDrawdownPnl);
  const profitFactor = unit === 'R' ? stats.profitFactor : stats.profitFactorPnl;
  const percentHint = (money: number) => (unit === 'money' && capital > 0 ? i18n.t('analysis.capital2', { capital: formatSigned(toPercent(money, capital), '%') }) : undefined);
  const referenceIsMoney = unit === 'R';

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
      <StatCard label={i18n.t('analysis.totalTrades')} value={String(stats.totalTrades)} hint={i18n.t('analysis.closed', { closedTrades: stats.closedTrades })} />
      <StatCard label="Win rate" value={formatPercent(stats.winRate)} hint={`${stats.wins}W / ${stats.losses}L / ${stats.breakevens}BE`} />
      <StatCard label={UNIT_LABELS[unit].total} value={format(total)} tone={valueTone(total)} hint={percentHint(stats.totalPnl)} />
      <StatCard label={UNIT_LABELS[unit].average} value={format(average)} tone={valueTone(average)} hint={percentHint(stats.averagePnl) ?? i18n.t('analysis.expectancyTrade')} />
      <StatCard label="Profit factor" value={profitFactor === null ? '∞' : formatNumber(profitFactor)} />
      <StatCard label="Max drawdown" value={format(maxDrawdown)} tone="text-loss" hint={i18n.t('analysis.current', { currentDrawdown: format(currentDrawdown) })} />
      <StatCard
        label={referenceIsMoney ? 'PnL' : i18n.t('analysis.totalR')}
        value={referenceIsMoney ? formatSignedMoney(stats.totalPnl, currency) : formatSigned(stats.totalR, 'R')}
        tone={valueTone(referenceIsMoney ? stats.totalPnl : stats.totalR)}
        hint={referenceIsMoney && capital > 0 ? i18n.t('analysis.capital2', { capital: formatSigned(toPercent(stats.totalPnl, capital), '%') }) : i18n.t('analysis.reference')}
      />
      <StatCard label={i18n.t('analysis.longestStreak')} value={`${stats.longestWinStreak}W · ${stats.longestLossStreak}L`} hint={i18n.t('analysis.standardSetup', { standardSetupRate: formatPercent(stats.standardSetupRate) })} />
    </div>
  );
}
