import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { TradeStats } from '../../../utils/stats';
import { CHART_COLORS, TOOLTIP_STYLE } from '../../../components/chartTheme';

export function ResultPieChart({ stats }: { stats: TradeStats }) {
  const slices = [
    { name: 'Thắng', value: stats.wins, color: CHART_COLORS.profit },
    { name: 'Thua', value: stats.losses, color: CHART_COLORS.loss },
    { name: 'Hoà', value: stats.breakevens, color: CHART_COLORS.neutral },
    { name: 'Đang mở', value: stats.totalTrades - stats.closedTrades, color: CHART_COLORS.open },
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
          <Tooltip {...TOOLTIP_STYLE} />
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
