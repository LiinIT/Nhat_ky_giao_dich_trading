import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useChartTheme } from '../../../components/chartTheme';
import { EmptyState } from '../../../components/StateViews';
import type { MonthlyTotal } from '../../../utils/stats';
import type { DisplayUnit } from '../../../utils/displayUnit';
import { toPercent } from '../../../utils/capital';
import { i18n } from '../../../i18n';

const DATA_KEYS = { R: 'totalR', money: 'totalPnl', percent: 'totalPct' } as const;
const SERIES_NAMES = { R: i18n.t('analysis.totalR'), money: i18n.t('analysis.pL'), percent: i18n.t('analysis.capital') } as const;

export function MonthlyRChart({ months, unit, capital }: { months: MonthlyTotal[]; unit: DisplayUnit; capital: number }) {
  const dataKey = DATA_KEYS[unit];
  const data = months.map((month) => ({ ...month, totalPct: toPercent(month.totalPnl, capital) }));
  const { colors, tooltip } = useChartTheme();
  if (!months.length) return <EmptyState message={i18n.t('analysis.noDataYet')} />;

  return (
    <div className="h-64">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" stroke={colors.axis} fontSize={11} />
          <YAxis stroke={colors.axis} fontSize={11} />
          <Tooltip {...tooltip} cursor={{ fill: colors.grid, opacity: 0.4 }} />
          <ReferenceLine y={0} stroke={colors.axis} />
          <Bar dataKey={dataKey} name={SERIES_NAMES[unit]} radius={[4, 4, 0, 0]}>
            {data.map((month) => (
              <Cell key={month.month} fill={month[dataKey] >= 0 ? colors.profit : colors.loss} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
