import { useMemo } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, ReferenceDot, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { AccountTransaction, TradingAccount } from '../../../types/account';
import type { Trade } from '../../../types/trade';
import { balanceSeries, capitalBase, toPercent } from '../../../utils/capital';
import { useChartTheme } from '../../../components/chartTheme';
import { Card } from '../../../components/Card';
import { EmptyState } from '../../../components/StateViews';
import { formatSigned, formatSignedMoney, valueTone } from '../../../utils/format';
import { i18n } from '../../../i18n';

interface CapitalChartProps {
  accounts: TradingAccount[];
  transactions: AccountTransaction[];
  trades: Trade[];
  scope: string | null;
  currency: string;
}

export function CapitalChart({ accounts, transactions, trades, scope, currency }: CapitalChartProps) {
  const { colors, tooltip } = useChartTheme();
  const base = useMemo(() => capitalBase(accounts, transactions, scope), [accounts, transactions, scope]);
  const points = useMemo(() => balanceSeries(accounts, transactions, trades, scope), [accounts, transactions, trades, scope]);
  const money = (value: number) => formatSignedMoney(value, currency).replace(/^\+/, '');
  const latest = points.at(-1);
  const profit = latest ? latest.pnl : 0;
  const growth = toPercent(profit, base.netInvested);

  const summary = [
    { label: i18n.t('analysis.ownedCapitalNet'), value: money(base.netInvested), tone: 'text-text' },
    { label: i18n.t('analysis.currentBalance'), value: money(latest?.balance ?? base.netInvested), tone: 'text-text' },
    { label: i18n.t('analysis.pL'), value: formatSignedMoney(profit, currency), tone: valueTone(profit) },
    { label: i18n.t('analysis.growth'), value: formatSigned(growth, '%'), tone: valueTone(growth) },
  ];

  return (
    <Card title={i18n.t('analysis.ownedCapitalChart')}>
      <div className="mb-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        {summary.map((item) => (
          <div key={item.label} className="min-w-0 rounded-2xl bg-surface-2/60 p-2.5">
            <p className="truncate text-[10px] text-muted">{item.label}</p>
            <p className={`truncate text-sm font-semibold tabular-nums ${item.tone}`} title={item.value}>{item.value}</p>
          </div>
        ))}
      </div>
      {base.netInvested <= 0 && !points.length ? (
        <EmptyState message={i18n.t('analysis.enterInitialCapitalDeposits')} />
      ) : (
        <div className="h-72">
          <ResponsiveContainer>
            <ComposedChart data={points} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
              <defs>
                <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={colors.line} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={colors.line} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" />
              <XAxis dataKey="label" stroke={colors.axis} fontSize={10} minTickGap={16} />
              <YAxis stroke={colors.axis} fontSize={11} width={64} domain={['auto', 'auto']} tickFormatter={(value: number) => Intl.NumberFormat('en-US', { notation: 'compact' }).format(value)} />
              <Tooltip {...tooltip} />
              <Area type="monotone" dataKey="balance" name={i18n.t('analysis.balance')} stroke={colors.line} strokeWidth={2} fill="url(#balanceFill)" />
              <Line type="stepAfter" dataKey="invested" name={i18n.t('analysis.netCapitalCapitalDeposits')} stroke={colors.axis} strokeDasharray="5 4" dot={false} />
              {points
                .filter((point) => point.transfer !== 0)
                .map((point) => (
                  <ReferenceDot key={point.date} x={point.label} y={point.balance} r={4} fill={point.transfer > 0 ? colors.profit : colors.loss} stroke="none" />
                ))}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
      <p className="mt-2 text-[11px] text-muted">{i18n.t('analysis.dashedLineCapitalPut')}</p>
    </Card>
  );
}
