import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { EquityPoint } from '../../../utils/stats';
import { useChartTheme } from '../../../components/chartTheme';
import { EmptyState } from '../../../components/StateViews';

export function EquityCurveChart({ points }: { points: EquityPoint[] }) {
  const { colors, tooltip } = useChartTheme();
  if (!points.length) return <EmptyState message="Chưa có lệnh đã đóng" />;

  return (
    <div className="h-72">
      <ResponsiveContainer>
        <ComposedChart data={points} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" />
          <XAxis dataKey="label" hide />
          <YAxis stroke={colors.axis} fontSize={11} />
          <Tooltip {...tooltip} />
          <Area dataKey="drawdownR" name="Drawdown (R)" fill={colors.loss} fillOpacity={0.15} stroke="none" />
          <Line dataKey="cumulativeR" name="R tích luỹ" stroke={colors.line} strokeWidth={2} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
