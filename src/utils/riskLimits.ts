import type { Trade } from '../types/trade';
import type { RiskLimits } from '../types/profile';
import { closedTradesOf, localDateKey, sortByTradedAt } from './stats';
import { i18n } from '../i18n';

export interface RiskStatus {
  todayR: number;
  todayTrades: number;
  consecutiveLosses: number;
  violations: string[];
}

export function currentLossStreak(trades: Trade[]): number {
  const closed = sortByTradedAt(closedTradesOf(trades));
  let streak = 0;
  for (let i = closed.length - 1; i >= 0 && closed[i].result === 'loss'; i -= 1) streak += 1;
  return streak;
}

export function evaluateRisk(trades: Trade[], limits: Partial<RiskLimits>, now: Date = new Date()): RiskStatus {
  const today = localDateKey(now.toISOString());
  const todays = trades.filter((trade) => localDateKey(trade.traded_at) === today);
  const todayR = Math.round(closedTradesOf(todays).reduce((sum, trade) => sum + (trade.rr_achieved ?? 0), 0) * 100) / 100;
  const consecutiveLosses = currentLossStreak(trades);
  const violations: string[] = [];

  if (limits.dailyLossLimitR && todayR <= -Math.abs(limits.dailyLossLimitR)) {
    violations.push(i18n.t('riskViolations.dailyLoss', { today: todayR, limit: Math.abs(limits.dailyLossLimitR) }));
  }
  if (limits.maxTradesPerDay && todays.length >= limits.maxTradesPerDay) {
    violations.push(i18n.t('riskViolations.maxTrades', { today: todays.length, limit: limits.maxTradesPerDay }));
  }
  if (limits.maxConsecutiveLosses && consecutiveLosses >= limits.maxConsecutiveLosses) {
    violations.push(i18n.t('riskViolations.lossStreak', { streak: consecutiveLosses, limit: limits.maxConsecutiveLosses }));
  }
  return { todayR, todayTrades: todays.length, consecutiveLosses, violations };
}
