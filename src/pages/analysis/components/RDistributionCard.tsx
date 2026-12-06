import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Trade } from '../../../types/trade';
import { rDistribution } from '../../../utils/stats';
import { Card } from '../../../components/Card';
import { useChartTheme } from '../../../components/chartTheme';

export function RDistributionCard({ trades }: { trades: Trade[] }) {
  const { colors, tooltip } = useChartTheme();
  const buckets = useMemo(() => rDistribution(trades), [trades]);

  return (
    <Card title="Phân bố R mỗi lệnh">
      <div className="h-56">
        <ResponsiveContainer>
          <BarChart data={buckets} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" stroke={colors.axis} fontSize={10} interval={1} />
            <YAxis allowDecimals={false} stroke={colors.axis} fontSize={11} />
            <Tooltip {...tooltip} cursor={{ fill: colors.grid, opacity: 0.4 }} />
            <Bar dataKey="count" name="Số lệnh" radius={[6, 6, 0, 0]}>
              {buckets.map((bucket) => (
                <Cell key={bucket.label} fill={bucket.from < 0 ? colors.loss : colors.profit} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-muted">Cột ngoài cùng gộp các lệnh ≤ -2R hoặc ≥ 4.5R.</p>
    </Card>
  );
}
