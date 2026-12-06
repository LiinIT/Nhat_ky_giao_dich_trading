import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from '../../../components/chartTheme';
import { EmptyState } from '../../../components/StateViews';

export function MonthlyRChart({ months }: { months: { month: string; totalR: number }[] }) {
  const { colors, tooltip } = useChartTheme();
  if (!months.length) return <EmptyState message="Chưa có dữ liệu" />;

  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={months} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" stroke={colors.axis} fontSize={11} />
          <YAxis stroke={colors.axis} fontSize={11} />
          <Tooltip {...tooltip} cursor={{ fill: colors.grid, opacity: 0.4 }} />
          <ReferenceLine y={0} stroke={colors.axis} />
          <Bar dataKey="totalR" name="Tổng R" radius={[4, 4, 0, 0]}>
            {months.map((month) => (
              <Cell key={month.month} fill={month.totalR >= 0 ? colors.profit : colors.loss} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
