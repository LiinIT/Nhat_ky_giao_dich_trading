import type { Trade } from '../types/trade';
import { closedTradesOf, sessionOf, sortByTradedAt } from './stats';
import { methodologyOf } from '../constants/entryFactorGroups';
import { i18n } from '../i18n';
import { displayValue } from '../i18n/valueLabels';

export type DiagnosticCategory = 'psychology' | 'discipline' | 'technical' | 'risk' | 'exit' | 'timing' | 'strength';
export type DiagnosticSeverity = 'high' | 'medium' | 'low' | 'positive';

export interface Diagnostic {
  id: string;
  category: DiagnosticCategory;
  severity: DiagnosticSeverity;
  title: string;
  evidence: string;
  reason: string;
  fix: string;
}

export const MIN_SAMPLE = 5;
const MEANINGFUL_GAP_R = 0.3;
const HIGH_GAP_R = 0.8;
const REVENGE_WINDOW_MS = 60 * 60_000;
const OVERTRADE_DAILY_COUNT = 4;
const EARLY_EXIT_RATIO = 0.4;
const OVERSIZED_LOSS_R = -1.15;
const LOW_PLANNED_RR = 1.5;
const SCALP_MINUTES = 5;
const WEEKDAYS = [i18n.t('diagnostics.sunday'), i18n.t('diagnostics.monday'), i18n.t('diagnostics.tuesday'), i18n.t('diagnostics.wednesday'), i18n.t('diagnostics.thursday'), i18n.t('diagnostics.friday'), i18n.t('diagnostics.saturday')];

interface GroupStats {
  count: number;
  avgR: number;
  winRate: number;
}

function statsOf(trades: Trade[]): GroupStats {
  const withR = trades.filter((trade) => trade.rr_achieved !== null);
  const decisive = trades.filter((trade) => trade.result === 'win' || trade.result === 'loss');
  const wins = decisive.filter((trade) => trade.result === 'win').length;
  return {
    count: trades.length,
    avgR: withR.length ? withR.reduce((sum, trade) => sum + (trade.rr_achieved ?? 0), 0) / withR.length : 0,
    winRate: decisive.length ? (wins / decisive.length) * 100 : 0,
  };
}

const r = (value: number) => `${value > 0 ? '+' : ''}${(Math.round(value * 100) / 100).toString()}R`;
const pct = (value: number) => `${Math.round(value)}%`;

function severityOfGap(gap: number): DiagnosticSeverity {
  if (gap >= HIGH_GAP_R) return 'high';
  return gap >= MEANINGFUL_GAP_R * 2 ? 'medium' : 'low';
}

function groupBy(trades: Trade[], keyOf: (trade: Trade) => string[]): Map<string, Trade[]> {
  const groups = new Map<string, Trade[]>();
  for (const trade of trades) {
    for (const key of keyOf(trade)) {
      const group = groups.get(key) ?? [];
      group.push(trade);
      groups.set(key, group);
    }
  }
  return groups;
}

function worstGroup(trades: Trade[], keyOf: (trade: Trade) => string[], baseline: GroupStats) {
  return [...groupBy(trades, keyOf).entries()]
    .map(([key, group]) => ({ key, stats: statsOf(group) }))
    .filter(({ stats }) => stats.count >= MIN_SAMPLE && stats.avgR < 0 && baseline.avgR - stats.avgR >= MEANINGFUL_GAP_R)
    .sort((a, b) => a.stats.avgR - b.stats.avgR)[0];
}

function bestGroup(trades: Trade[], keyOf: (trade: Trade) => string[], baseline: GroupStats) {
  return [...groupBy(trades, keyOf).entries()]
    .map(([key, group]) => ({ key, stats: statsOf(group) }))
    .filter(({ stats }) => stats.count >= MIN_SAMPLE && stats.avgR > 0 && stats.avgR - baseline.avgR >= MEANINGFUL_GAP_R)
    .sort((a, b) => b.stats.avgR - a.stats.avgR)[0];
}

function compareSplit(inGroup: Trade[], outGroup: Trade[]) {
  if (inGroup.length < MIN_SAMPLE || outGroup.length < MIN_SAMPLE) return null;
  const inside = statsOf(inGroup);
  const outside = statsOf(outGroup);
  const gap = outside.avgR - inside.avgR;
  return gap >= MEANINGFUL_GAP_R ? { inside, outside, gap } : null;
}

function isCounterTrend(trade: Trade): boolean {
  const trend = (trade.trend_large ?? '').toLowerCase();
  if (!trend) return false;
  const isUp = /tăng|up|bull/.test(trend);
  const isDown = /giảm|down|bear/.test(trend);
  return (trade.side === 'buy' && isDown) || (trade.side === 'sell' && isUp);
}

function revengeTrades(sorted: Trade[]): Trade[] {
  return sorted.filter((trade, index) => {
    const previous = sorted[index - 1];
    if (!previous || previous.result !== 'loss') return false;
    const previousEnd = new Date(previous.closed_at ?? previous.traded_at).getTime();
    return new Date(trade.traded_at).getTime() - previousEnd <= REVENGE_WINDOW_MS;
  });
}

function afterLossStreak(sorted: Trade[]): Trade[] {
  return sorted.filter((_, index) => index >= 2 && sorted[index - 1].result === 'loss' && sorted[index - 2].result === 'loss');
}

export function diagnoseTrades(trades: Trade[]): Diagnostic[] {
  const closed = sortByTradedAt(closedTradesOf(trades));
  if (closed.length < MIN_SAMPLE) return [];
  const baseline = statsOf(closed);
  const diagnostics: Diagnostic[] = [];
  const push = (diagnostic: Diagnostic) => diagnostics.push(diagnostic);

  const psychology = worstGroup(closed, (t) => (t.psychology ? [t.psychology] : []), baseline);
  if (psychology) {
    push({
      id: 'psychology-state',
      category: 'psychology',
      severity: severityOfGap(baseline.avgR - psychology.stats.avgR),
      title: i18n.t('diagnostics.stateCausingLosses', { key: displayValue(psychology.key) }),
      evidence: i18n.t('diagnostics.tradesAvgTradeWr', { count: psychology.stats.count, avgR: r(psychology.stats.avgR), winRate: pct(psychology.stats.winRate), avgR2: r(baseline.avgR), winRate2: pct(baseline.winRate) }),
      reason: i18n.t('diagnostics.emotionsTakeOverRushed'),
      fix: i18n.t('diagnostics.whenNoticeStop15', { key: displayValue(psychology.key) }),
    });
  }

  const revengeSet = new Set(revengeTrades(closed));
  const revenge = compareSplit([...revengeSet], closed.filter((trade) => !revengeSet.has(trade)));
  if (revenge) {
    push({
      id: 'revenge',
      category: 'psychology',
      severity: severityOfGap(revenge.gap),
      title: i18n.t('diagnostics.signsRevengeTradingAfter'),
      evidence: i18n.t('diagnostics.tradesEnteredWithin60', { count: revenge.inside.count, avgR: r(revenge.inside.avgR), avgR2: r(revenge.outside.avgR) }),
      reason: i18n.t('diagnostics.wantingWinLossBack'),
      fix: i18n.t('diagnostics.setRulePauseLeast'),
    });
  }

  const tiltSet = new Set(afterLossStreak(closed));
  const tilt = compareSplit([...tiltSet], closed.filter((trade) => !tiltSet.has(trade)));
  if (tilt) {
    push({
      id: 'tilt',
      category: 'psychology',
      severity: severityOfGap(tilt.gap),
      title: i18n.t('diagnostics.resultsWorsenAfter2'),
      evidence: i18n.t('diagnostics.tradesAfter2Loss', { count: tilt.inside.count, avgR: r(tilt.inside.avgR), winRate: pct(tilt.inside.winRate), avgR2: r(tilt.outside.avgR) }),
      reason: i18n.t('diagnostics.losingStreaksCostConfidence'),
      fix: i18n.t('diagnostics.setStopAfterN'),
    });
  }

  const nonStandard = compareSplit(closed.filter((t) => !t.is_standard_setup), closed.filter((t) => t.is_standard_setup));
  if (nonStandard) {
    push({
      id: 'off-setup',
      category: 'discipline',
      severity: severityOfGap(nonStandard.gap),
      title: i18n.t('diagnostics.nonStandardSetupsUnderperform'),
      evidence: i18n.t('diagnostics.nonStandardTradesAvg', { count: nonStandard.inside.count, avgR: r(nonStandard.inside.avgR), avgR2: r(nonStandard.outside.avgR) }),
      reason: i18n.t('diagnostics.enteringFeelWithoutConfirmation'),
      fix: i18n.t('diagnostics.onlyTradeProvenSetups'),
    });
  }

  const withChecklist = closed.filter((t) => t.rules_total > 0);
  const violated = compareSplit(
    withChecklist.filter((t) => t.rules_followed.length < t.rules_total),
    withChecklist.filter((t) => t.rules_followed.length >= t.rules_total),
  );
  if (violated) {
    push({
      id: 'rules',
      category: 'discipline',
      severity: severityOfGap(violated.gap),
      title: i18n.t('diagnostics.checklistViolationsHurtResults'),
      evidence: i18n.t('diagnostics.violationsTradesAvg100', { count: violated.inside.count, avgR: r(violated.inside.avgR), avgR2: r(violated.outside.avgR) }),
      reason: i18n.t('diagnostics.ignoringOwnRulesAvoidable'),
      fix: i18n.t('diagnostics.treatChecklistAsMandatory'),
    });
  }

  const tradesPerDay = new Map<string, number>();
  for (const trade of closed) {
    const day = new Date(trade.traded_at).toDateString();
    tradesPerDay.set(day, (tradesPerDay.get(day) ?? 0) + 1);
  }
  const busyDay = (t: Trade) => (tradesPerDay.get(new Date(t.traded_at).toDateString()) ?? 0) >= OVERTRADE_DAILY_COUNT;
  const overtrade = compareSplit(closed.filter(busyDay), closed.filter((t) => !busyDay(t)));
  if (overtrade) {
    push({
      id: 'overtrading',
      category: 'discipline',
      severity: severityOfGap(overtrade.gap),
      title: i18n.t('diagnostics.overtradingDaysTradesDo', { overtradeDailyCount: OVERTRADE_DAILY_COUNT }),
      evidence: i18n.t('diagnostics.busyDaysAvgTrade', { avgR: r(overtrade.inside.avgR), avgR2: r(overtrade.outside.avgR) }),
      reason: i18n.t('diagnostics.moreTradesLowerSetup'),
      fix: i18n.t('diagnostics.capTradesDayAccounts', { overtradeDailyCount: OVERTRADE_DAILY_COUNT - 1 }),
    });
  }

  const counterTrend = compareSplit(closed.filter(isCounterTrend), closed.filter((t) => t.trend_large && !isCounterTrend(t)));
  if (counterTrend) {
    push({
      id: 'counter-trend',
      category: 'technical',
      severity: severityOfGap(counterTrend.gap),
      title: i18n.t('diagnostics.tradingAgainstHigherTimeframe'),
      evidence: i18n.t('diagnostics.counterTrendTradesAvg', { count: counterTrend.inside.count, avgR: r(counterTrend.inside.avgR), avgR2: r(counterTrend.outside.avgR) }),
      reason: i18n.t('diagnostics.higherTimeframeFlowUsually'),
      fix: i18n.t('diagnostics.defineH4D1Trend'),
    });
  }

  const methodology = worstGroup(closed, (t) => [...new Set(t.entry_factors.map(methodologyOf))], baseline);
  if (methodology) {
    push({
      id: 'methodology',
      category: 'technical',
      severity: severityOfGap(baseline.avgR - methodology.stats.avgR),
      title: i18n.t('diagnostics.methodologyNotWorkingYet', { key: displayValue(methodology.key) }),
      evidence: i18n.t('diagnostics.tradesAvgWr', { count: methodology.stats.count, avgR: r(methodology.stats.avgR), winRate: pct(methodology.stats.winRate) }),
      reason: i18n.t('diagnostics.mayNotHaveMastered'),
      fix: i18n.t('diagnostics.backtestMethodologyMainAsset'),
    });
  }

  const factor = worstGroup(closed, (t) => t.entry_factors, baseline);
  if (factor && factor.key !== methodology?.key) {
    push({
      id: 'factor',
      category: 'technical',
      severity: severityOfGap(baseline.avgR - factor.stats.avgR),
      title: i18n.t('diagnostics.factorOftenLeadsLosses', { key: displayValue(factor.key) }),
      evidence: i18n.t('diagnostics.tradesAvgWr', { count: factor.stats.count, avgR: r(factor.stats.avgR), winRate: pct(factor.stats.winRate) }),
      reason: i18n.t('diagnostics.factorMayUsedIts'),
      fix: i18n.t('diagnostics.onlyUseCombinedLeast'),
    });
  }

  const asset = worstGroup(closed, (t) => [t.asset], baseline);
  if (asset) {
    push({
      id: 'asset',
      category: 'technical',
      severity: severityOfGap(baseline.avgR - asset.stats.avgR),
      title: i18n.t('diagnostics.draggingPerformanceDown', { key: asset.key }),
      evidence: i18n.t('diagnostics.tradesAvgWr', { count: asset.stats.count, avgR: r(asset.stats.avgR), winRate: pct(asset.stats.winRate) }),
      reason: i18n.t('diagnostics.eachAssetHasIts'),
      fix: i18n.t('diagnostics.pauseReduceSizeFocus', { key: asset.key }),
    });
  }

  const noStop = closed.filter((t) => t.stop_loss === null);
  if (noStop.length >= MIN_SAMPLE) {
    const stats = statsOf(noStop);
    push({
      id: 'no-stop',
      category: 'risk',
      severity: noStop.length / closed.length >= 0.3 ? 'high' : 'medium',
      title: i18n.t('diagnostics.manyTradesWithoutStop'),
      evidence: i18n.t('diagnostics.tradesWithoutSlWr', { count: noStop.length, count2: closed.length, closed: pct((noStop.length / closed.length) * 100), winRate: pct(stats.winRate) }),
      reason: i18n.t('diagnostics.withoutSlRiskCannot'),
      fix: i18n.t('diagnostics.alwaysSetSlEntry'),
    });
  }

  const oversized = closed.filter((t) => t.rr_achieved !== null && t.rr_achieved <= OVERSIZED_LOSS_R);
  if (oversized.length >= 2) {
    const worst = Math.min(...oversized.map((t) => t.rr_achieved ?? 0));
    push({
      id: 'oversized-loss',
      category: 'risk',
      severity: oversized.length >= MIN_SAMPLE ? 'high' : 'medium',
      title: i18n.t('diagnostics.lossesLargerThan1r'),
      evidence: i18n.t('diagnostics.lossesBeyond1rWorst', { count: oversized.length, worst: r(worst) }),
      reason: i18n.t('diagnostics.usuallyFromMovingSl'),
      fix: i18n.t('diagnostics.neverMoveSlFurther'),
    });
  }

  const lowPlanned = compareSplit(
    closed.filter((t) => t.risk_reward !== null && t.risk_reward < LOW_PLANNED_RR),
    closed.filter((t) => t.risk_reward !== null && t.risk_reward >= LOW_PLANNED_RR),
  );
  if (lowPlanned) {
    push({
      id: 'low-rr',
      category: 'risk',
      severity: severityOfGap(lowPlanned.gap),
      title: i18n.t('diagnostics.plannedRRBelow', { lowPlannedRr: LOW_PLANNED_RR }),
      evidence: i18n.t('diagnostics.lowRRTrades', { count: lowPlanned.inside.count, avgR: r(lowPlanned.inside.avgR), lowPlannedRr: LOW_PLANNED_RR, avgR2: r(lowPlanned.outside.avgR) }),
      reason: i18n.t('diagnostics.lowRRNeeds'),
      fix: i18n.t('diagnostics.onlyEnterWhenSensible', { lowPlannedRr: LOW_PLANNED_RR }),
    });
  }

  const winsWithExit = closed.filter((t) => t.result === 'win' && t.exit_type);
  const earlyProfits = winsWithExit.filter((t) => t.exit_type === 'early_profit');
  if (winsWithExit.length >= MIN_SAMPLE && earlyProfits.length / winsWithExit.length >= EARLY_EXIT_RATIO) {
    push({
      id: 'early-profit',
      category: 'exit',
      severity: earlyProfits.length / winsWithExit.length >= 0.6 ? 'high' : 'medium',
      title: i18n.t('diagnostics.takingProfitEarlyBefore'),
      evidence: i18n.t('diagnostics.winnersClosedBeforeTp', { count: earlyProfits.length, count2: winsWithExit.length, winsWithExit: pct((earlyProfits.length / winsWithExit.length) * 100) }),
      reason: i18n.t('diagnostics.fearGivingBackProfit'),
      fix: i18n.t('diagnostics.takePartialProfit1r'),
    });
  }

  const lossesWithExit = closed.filter((t) => t.result === 'loss' && t.exit_type);
  const earlyCuts = lossesWithExit.filter((t) => t.exit_type === 'early_cut');
  if (lossesWithExit.length >= MIN_SAMPLE && earlyCuts.length / lossesWithExit.length >= EARLY_EXIT_RATIO) {
    push({
      id: 'early-cut',
      category: 'exit',
      severity: 'medium',
      title: i18n.t('diagnostics.cuttingLossesBeforeSl'),
      evidence: i18n.t('diagnostics.losersClosedBeforeSl', { count: earlyCuts.length, count2: lossesWithExit.length }),
      reason: i18n.t('diagnostics.slMayTooFar'),
      fix: i18n.t('diagnostics.putSlWhereIdea'),
    });
  }

  const winnersWithMfe = closed.filter((t) => t.result === 'win' && t.mfe_r !== null && t.rr_achieved !== null);
  if (winnersWithMfe.length >= MIN_SAMPLE) {
    const leftOnTable = winnersWithMfe.reduce((sum, t) => sum + ((t.mfe_r ?? 0) - (t.rr_achieved ?? 0)), 0) / winnersWithMfe.length;
    if (leftOnTable >= 1) {
      push({
        id: 'left-on-table',
        category: 'exit',
        severity: leftOnTable >= 2 ? 'high' : 'medium',
        title: i18n.t('diagnostics.leavingLotProfitWinners'),
        evidence: i18n.t('diagnostics.averageMfeExceedsR', { leftOnTable: r(leftOnTable) }),
        reason: i18n.t('diagnostics.tpTooCloseExit'),
        fix: i18n.t('diagnostics.setTpNextLiquidity'),
      });
    }
  }

  const session = worstGroup(closed, (t) => [sessionOf(t.traded_at)], baseline);
  if (session) {
    push({
      id: 'session',
      category: 'timing',
      severity: severityOfGap(baseline.avgR - session.stats.avgR),
      title: i18n.t('diagnostics.doesNotSuit', { key: session.key }),
      evidence: i18n.t('diagnostics.tradesAvgWr', { count: session.stats.count, avgR: r(session.stats.avgR), winRate: pct(session.stats.winRate) }),
      reason: i18n.t('diagnostics.volatilityLiquidityDifferPer'),
      fix: i18n.t('diagnostics.avoidTradingSessionOnly'),
    });
  }

  const weekday = worstGroup(closed, (t) => [WEEKDAYS[new Date(t.traded_at).getDay()]], baseline);
  if (weekday) {
    push({
      id: 'weekday',
      category: 'timing',
      severity: 'low',
      title: i18n.t('diagnostics.usuallyLosingDay', { key: weekday.key }),
      evidence: i18n.t('diagnostics.tradesAvg', { count: weekday.stats.count, avgR: r(weekday.stats.avgR) }),
      reason: i18n.t('diagnostics.possiblyDueNewsCalendar'),
      fix: i18n.t('diagnostics.reduceSizeOnlyTake', { key: weekday.key }),
    });
  }

  const news = compareSplit(closed.filter((t) => t.is_news_trade), closed.filter((t) => !t.is_news_trade));
  if (news) {
    push({
      id: 'news',
      category: 'timing',
      severity: severityOfGap(news.gap),
      title: i18n.t('diagnostics.tradingAroundNewsReleases'),
      evidence: i18n.t('diagnostics.newsTradesTradesAvg', { count: news.inside.count, avgR: r(news.inside.avgR), avgR2: r(news.outside.avgR) }),
      reason: i18n.t('diagnostics.widerSpreadsSlippageTwo'),
      fix: i18n.t('diagnostics.doNotEnter15'),
    });
  }

  const holding = (t: Trade) => (t.closed_at ? (new Date(t.closed_at).getTime() - new Date(t.traded_at).getTime()) / 60_000 : null);
  const scalp = compareSplit(
    closed.filter((t) => (holding(t) ?? Infinity) < SCALP_MINUTES),
    closed.filter((t) => (holding(t) ?? -1) >= SCALP_MINUTES),
  );
  if (scalp) {
    push({
      id: 'too-short',
      category: 'timing',
      severity: 'low',
      title: i18n.t('diagnostics.tradesHeldUnderMinutes', { scalpMinutes: SCALP_MINUTES }),
      evidence: i18n.t('diagnostics.shortTradesAvgLonger', { count: scalp.inside.count, avgR: r(scalp.inside.avgR), avgR2: r(scalp.outside.avgR) }),
      reason: i18n.t('diagnostics.enteringExitingTooFast'),
      fix: i18n.t('diagnostics.onlyTradeChosenTimeframe'),
    });
  }

  const strengths: [string, ReturnType<typeof bestGroup>, string][] = [
    [i18n.t('diagnostics.asset'), bestGroup(closed, (t) => [t.asset], baseline), i18n.t('diagnostics.prioritiseAssetConsiderSlightly')],
    [i18n.t('diagnostics.methodology'), bestGroup(closed, (t) => [...new Set(t.entry_factors.map(methodologyOf))], baseline), i18n.t('diagnostics.edgeFocusRefiningDocument')],
    [i18n.t('diagnostics.session'), bestGroup(closed, (t) => [sessionOf(t.traded_at)], baseline), i18n.t('diagnostics.spendMostTradingTime')],
  ];
  for (const [label, group, fix] of strengths) {
    if (!group) continue;
    push({
      id: `strength-${label}`,
      category: 'strength',
      severity: 'positive',
      title: i18n.t('diagnostics.best', { label, key: group.key }),
      evidence: i18n.t('diagnostics.tradesAvgWrOverall', { count: group.stats.count, avgR: r(group.stats.avgR), winRate: pct(group.stats.winRate), avgR2: r(baseline.avgR) }),
      reason: i18n.t('diagnostics.clearlyBetterThanAverage'),
      fix,
    });
  }

  const order: Record<DiagnosticSeverity, number> = { high: 0, medium: 1, low: 2, positive: 3 };
  return diagnostics.sort((a, b) => order[a.severity] - order[b.severity]);
}
