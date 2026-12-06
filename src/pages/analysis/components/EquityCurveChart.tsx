import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Area, Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Trade } from '../../../types/trade';
import { buildDailyEquityCurve, buildEquityCurve } from '../../../utils/stats';
import { useChartTheme } from '../../../components/chartTheme';
import { EmptyState } from '../../../components/StateViews';
import type { DisplayUnit } from '../../../utils/displayUnit';
import { toPercent } from '../../../utils/capital';
import { i18n } from '../../../i18n';

type View = 'daily' | 'trade';
const VIEWS: { value: View; label: string }[] = [
  { value: 'daily', label: i18n.t('analysis.day') },
  { value: 'trade', label: i18n.t('analysis.trade') },
];

const SERIES = {
  R: { cumulative: 'cumulativeR', drawdown: 'drawdownR', daily: 'dailyR', cumulativeName: i18n.t('analysis.cumulativeR'), dailyName: i18n.t('analysis.rPerDay'), unitLabel: 'R' },
  money: { cumulative: 'cumulativePnl', drawdown: 'drawdownPnl', daily: 'dailyPnl', cumulativeName: i18n.t('analysis.cumulativePL'), dailyName: i18n.t('analysis.pLPerDay'), unitLabel: i18n.t('analysis.money') },
  percent: { cumulative: 'cumulativePct', drawdown: 'drawdownPct', daily: 'dailyPct', cumulativeName: i18n.t('analysis.cumulativeCapital'), dailyName: i18n.t('analysis.capitalPerDay'), unitLabel: i18n.t('analysis.capital') },
} as const;

export function EquityCurveChart({ trades, unit, capital }: { trades: Trade[]; unit: DisplayUnit; capital: number }) {
  const keys = SERIES[unit];
  const { colors, tooltip } = useChartTheme();
  const [view, setView] = useState<View>('daily');
  const dailyPoints = useMemo(
    () =>
      buildDailyEquityCurve(trades).map((point) => ({
        ...point,
        cumulativePct: toPercent(point.cumulativePnl, capital),
        drawdownPct: toPercent(point.drawdownPnl, capital),
        dailyPct: toPercent(point.dailyPnl, capital),
      })),
    [trades, capital],
  );
  const tradePoints = useMemo(
    () =>
      buildEquityCurve(trades).map((point) => ({
        ...point,
        cumulativePct: toPercent(point.cumulativePnl, capital),
        drawdownPct: toPercent(point.drawdownPnl, capital),
      })),
    [trades, capital],
  );
  const points = view === 'daily' ? dailyPoints : tradePoints;

  if (!tradePoints.length) return <EmptyState message={i18n.t('analysis.noClosedTradesYet')} />;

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
            <Area dataKey={keys.drawdown} name={`Drawdown (${keys.unitLabel})`} fill={colors.loss} fillOpacity={0.12} stroke="none" />
            {view === 'daily' && (
              <Bar dataKey={keys.daily} name={keys.dailyName} barSize={10} radius={[3, 3, 0, 0]}>
                {dailyPoints.map((point) => (
                  <Cell key={point.date} fill={point[keys.daily] >= 0 ? colors.profit : colors.loss} fillOpacity={0.7} />
                ))}
              </Bar>
            )}
            <Line dataKey={keys.cumulative} name={keys.cumulativeName} stroke={colors.line} strokeWidth={2} dot={view === 'daily' && dailyPoints.length < 40} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
