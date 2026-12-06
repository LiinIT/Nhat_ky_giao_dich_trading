import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { TradeStats } from '../../../utils/stats';
import { useChartTheme } from '../../../components/chartTheme';
import { i18n } from '../../../i18n';

export function ResultPieChart({ stats }: { stats: TradeStats }) {
  const { colors, tooltip } = useChartTheme();
  const slices = [
    { name: i18n.t('analysis.win'), value: stats.wins, color: colors.profit },
    { name: i18n.t('analysis.loss'), value: stats.losses, color: colors.loss },
    { name: i18n.t('analysis.breakeven'), value: stats.breakevens, color: colors.neutral },
    { name: i18n.t('analysis.open'), value: stats.totalTrades - stats.closedTrades, color: colors.open },
  ].filter((slice) => slice.value > 0);

  return (
    <div className="h-72">
      <ResponsiveContainer>
        <PieChart>
          <Pie data={slices} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={2} stroke="none">
            {slices.map((slice) => (
              <Cell key={slice.name} fill={slice.color} />
            ))}
          </Pie>
          <Tooltip {...tooltip} />
        </PieChart>
      </ResponsiveContainer>
      <div className="-mt-4 flex flex-wrap justify-center gap-3 text-xs">
        {slices.map((slice) => (
          <span key={slice.name} className="flex items-center gap-1 text-muted">
            <span className="h-2 w-2 rounded-full" style={{ background: slice.color }} />
            {slice.name} ({slice.value})
          </span>
        ))}
      </div>
    </div>
  );
}
