import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Area, Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Trade } from '../../../types/trade';
import { buildDailyEquityCurve, buildEquityCurve } from '../../../utils/stats';
import { useChartTheme } from '../../../components/chartTheme';
import { EmptyState } from '../../../components/StateViews';

type View = 'daily' | 'trade';
const VIEWS: { value: View; label: string }[] = [
  { value: 'daily', label: 'Theo ngày' },
  { value: 'trade', label: 'Theo lệnh' },
];

export function EquityCurveChart({ trades }: { trades: Trade[] }) {
  const { colors, tooltip } = useChartTheme();
  const [view, setView] = useState<View>('daily');
  const dailyPoints = useMemo(() => buildDailyEquityCurve(trades), [trades]);
  const tradePoints = useMemo(() => buildEquityCurve(trades), [trades]);
  const points = view === 'daily' ? dailyPoints : tradePoints;

  if (!tradePoints.length) return <EmptyState message="Chưa có lệnh đã đóng" />;

  return (
    <div>
      <div className="mb-2 inline-flex rounded-full bg-surface-2 p-1">
        {VIEWS.map((item) => (
          <button
            key={item.value}
            onClick={() => setView(item.value)}
            className={`relative rounded-full px-3 py-1 text-xs transition-colors ${view === item.value ? 'text-on-accent' : 'text-muted hover:text-text'}`}
          >
            {view === item.value && (
              <motion.span layoutId="equity-view" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />
            )}
            <span className="relative">{item.label}</span>
          </button>
        ))}
      </div>
      <div className="h-72">
        <ResponsiveContainer>
          <ComposedChart data={points} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke={colors.axis} fontSize={10} minTickGap={16} />
            <YAxis stroke={colors.axis} fontSize={11} />
            <Tooltip {...tooltip} />
            <ReferenceLine y={0} stroke={colors.axis} strokeOpacity={0.5} />
            <Area dataKey="drawdownR" name="Drawdown (R)" fill={colors.loss} fillOpacity={0.12} stroke="none" />
            {view === 'daily' && (
              <Bar dataKey="dailyR" name="R trong ngày" barSize={10} radius={[3, 3, 0, 0]}>
                {dailyPoints.map((point) => (
                  <Cell key={point.date} fill={point.dailyR >= 0 ? colors.profit : colors.loss} fillOpacity={0.7} />
                ))}
              </Bar>
            )}
            <Line dataKey="cumulativeR" name="R tích luỹ" stroke={colors.line} strokeWidth={2} dot={view === 'daily' && dailyPoints.length < 40} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
