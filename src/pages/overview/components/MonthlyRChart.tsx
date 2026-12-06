import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS, TOOLTIP_STYLE } from '../../../components/chartTheme';
import { EmptyState } from '../../../components/StateViews';

export function MonthlyRChart({ months }: { months: { month: string; totalR: number }[] }) {
  if (!months.length) return <EmptyState message="Chưa có dữ liệu" />;

  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={months} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" stroke={CHART_COLORS.axis} fontSize={11} />
          <YAxis stroke={CHART_COLORS.axis} fontSize={11} />
          <Tooltip {...TOOLTIP_STYLE} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <ReferenceLine y={0} stroke={CHART_COLORS.axis} />
          <Bar dataKey="totalR" name="Tổng R" radius={[4, 4, 0, 0]}>
            {months.map((month) => (
              <Cell key={month.month} fill={month.totalR >= 0 ? CHART_COLORS.profit : CHART_COLORS.loss} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
