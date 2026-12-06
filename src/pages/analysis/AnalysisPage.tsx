import { useMemo } from 'react';
import { useFilteredTrades } from '../../hooks/useTrades';
import { useDisplayUnit } from '../../hooks/useDisplayUnit';
import { useAccountFilter } from '../../hooks/accountFilter';
import { useAccounts, useTransactions } from '../../hooks/useAccounts';
import { useAllTrades } from '../../hooks/useTrades';
import { capitalBase } from '../../utils/capital';
import { ALL_ACCOUNTS } from '../../constants/options';
import { CapitalChart } from './components/CapitalChart';
import { UnitToggle } from './components/UnitToggle';
import { breakdownBy, computeStats, monthlyR } from '../../utils/stats';
import { Card } from '../../components/Card';
import { BreakdownTable } from '../../components/BreakdownTable';
import { OverviewStats } from './components/OverviewStats';
import { EquityCurveChart } from './components/EquityCurveChart';
import { MonthlyRChart } from './components/MonthlyRChart';
import { ResultPieChart } from './components/ResultPieChart';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingState } from '../../components/StateViews';
import { BreakdownCard } from './components/BreakdownCard';
import { DiagnosticsCard } from './components/DiagnosticsCard';
import { RulesCard } from './components/RulesCard';
import { ReviewsCard } from './components/ReviewsCard';
import { RDistributionCard } from './components/RDistributionCard';
import { ExcursionCard } from './components/ExcursionCard';
import { PositionSizeCard } from './components/PositionSizeCard';
import { i18n } from '../../i18n';

const TOP_ASSETS = 8;
const EQUITY_TITLES = { R: i18n.t('analysis.equityCurveCumulativeR'), money: i18n.t('analysis.equityCurveCumulativeP'), percent: i18n.t('analysis.equityCurveCumulativeCapital') } as const;
const MONTHLY_TITLES = { R: i18n.t('analysis.rMonth'), money: i18n.t('analysis.pLMonth'), percent: i18n.t('analysis.capitalMonth') } as const;

export function AnalysisPage() {
  const { trades, isLoading, error, refetch } = useFilteredTrades();
  const { unit, setUnit } = useDisplayUnit();
  const { selectedAccountId } = useAccountFilter();
  const { data: accounts = [] } = useAccounts();
  const { data: transactions = [] } = useTransactions();
  const { data: allTrades = [] } = useAllTrades();
  const currency = accounts.find((account) => account.id === selectedAccountId)?.currency ?? 'USD';
  const scope = selectedAccountId === ALL_ACCOUNTS ? null : selectedAccountId;
  const capital = useMemo(() => capitalBase(accounts, transactions, scope).netInvested, [accounts, transactions, scope]);
  const isPercentAvailable = capital > 0;
  const effectiveUnit = unit === 'percent' && !isPercentAvailable ? 'money' : unit;
  const stats = useMemo(() => computeStats(trades), [trades]);
  const months = useMemo(() => monthlyR(trades), [trades]);
  const assetRows = useMemo(() => breakdownBy(trades, (trade) => [trade.asset]), [trades]);

  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <>
      <PageHeader
        title={i18n.t('analysis.analysisReview')}
        subtitle={i18n.t('analysis.findStrengthsWeaknessesReview')}
        actions={<UnitToggle unit={effectiveUnit} currency={currency} isPercentAvailable={isPercentAvailable} onChange={setUnit} />}
      />
      <div className="mb-4">
        <DiagnosticsCard trades={trades} />
      </div>
      <section className="mb-4 space-y-4">
        <OverviewStats stats={stats} unit={effectiveUnit} currency={currency} capital={capital} />
        <CapitalChart accounts={accounts} transactions={transactions} trades={allTrades} scope={scope} currency={currency} />
        <div className="grid gap-4 xl:grid-cols-3">
          <Card title={EQUITY_TITLES[effectiveUnit]} className="xl:col-span-2">
            <EquityCurveChart trades={trades} unit={effectiveUnit} capital={capital} />
          </Card>
          <Card title={i18n.t('analysis.resultDistribution')}>
            <ResultPieChart stats={stats} />
          </Card>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Card title={MONTHLY_TITLES[effectiveUnit]}>
            <MonthlyRChart months={months} unit={effectiveUnit} capital={capital} />
          </Card>
          <Card title={i18n.t('analysis.performanceAsset')}>
            <BreakdownTable rows={assetRows} keyLabel={i18n.t('analysis.asset')} limit={TOP_ASSETS} unit={effectiveUnit} currency={currency} capital={capital} />
          </Card>
        </div>
      </section>
      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <BreakdownCard trades={trades} unit={effectiveUnit} currency={currency} capital={capital} />
          <div className="grid gap-4 md:grid-cols-2">
            <RDistributionCard trades={trades} />
            <ExcursionCard trades={trades} />
          </div>
          <ReviewsCard trades={trades} />
        </div>
        <div className="space-y-4">
          <RulesCard />
          <PositionSizeCard />
        </div>
      </div>
    </>
  );
}
