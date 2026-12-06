import type { Trade } from '../types/trade';
import type { RiskLimits } from '../types/profile';
import { closedTradesOf, localDateKey, sortByTradedAt } from './stats';
import { i18n } from '../i18n';

export const DISCIPLINE_SAMPLE = 20;
const REVENGE_WINDOW_MS = 60 * 60_000;
const OVERSIZED_LOSS_R = -1.15;

export interface DisciplineComponent {
  key: string;
  label: string;
  value: number;
  weight: number;
  detail: string;
}

export interface DisciplineScore {
  score: number;
  sample: number;
  components: DisciplineComponent[];
}

const pct = (part: number, total: number) => (total ? (part / total) * 100 : 0);

export function disciplineScore(trades: Trade[], limits: Partial<RiskLimits> = {}): DisciplineScore | null {
  const recent = sortByTradedAt(closedTradesOf(trades)).slice(-DISCIPLINE_SAMPLE);
  if (!recent.length) return null;
  const components: DisciplineComponent[] = [];

  const withChecklist = recent.filter((trade) => trade.rules_total > 0);
  if (withChecklist.length) {
    const ratio = withChecklist.reduce((sum, trade) => sum + Math.min(trade.rules_followed.length / trade.rules_total, 1), 0) / withChecklist.length;
    components.push({ key: 'checklist', label: i18n.t('discipline.checklist'), value: ratio * 100, weight: 25, detail: i18n.t('discipline.checklistDetail', { n: withChecklist.length }) });
  }

  const standard = recent.filter((trade) => trade.is_standard_setup).length;
  components.push({ key: 'setup', label: i18n.t('discipline.setup'), value: pct(standard, recent.length), weight: 20, detail: i18n.t('discipline.ratioTrades', { done: standard, total: recent.length }) });

  const withStop = recent.filter((trade) => trade.stop_loss !== null).length;
  components.push({ key: 'stop', label: i18n.t('discipline.stop'), value: pct(withStop, recent.length), weight: 20, detail: i18n.t('discipline.ratioTrades', { done: withStop, total: recent.length }) });

  const losses = recent.filter((trade) => trade.result === 'loss' && trade.rr_achieved !== null);
  if (losses.length) {
    const controlled = losses.filter((trade) => (trade.rr_achieved ?? 0) > OVERSIZED_LOSS_R).length;
    components.push({ key: 'loss-size', label: i18n.t('discipline.lossSize'), value: pct(controlled, losses.length), weight: 15, detail: i18n.t('discipline.ratioLosses', { done: controlled, total: losses.length }) });
  }

  const revenge = recent.filter((trade, index) => {
    const previous = recent[index - 1];
    if (!previous || previous.result !== 'loss') return false;
    return new Date(trade.traded_at).getTime() - new Date(previous.closed_at ?? previous.traded_at).getTime() <= REVENGE_WINDOW_MS;
  }).length;
  components.push({ key: 'revenge', label: i18n.t('discipline.revenge'), value: pct(recent.length - revenge, recent.length), weight: 10, detail: i18n.t('discipline.revengeDetail', { n: revenge }) });

  if (limits.maxTradesPerDay) {
    const perDay = new Map<string, number>();
    for (const trade of recent) perDay.set(localDateKey(trade.traded_at), (perDay.get(localDateKey(trade.traded_at)) ?? 0) + 1);
    const withinLimit = [...perDay.values()].filter((count) => count <= (limits.maxTradesPerDay ?? Infinity)).length;
    components.push({ key: 'trades-per-day', label: i18n.t('discipline.tradesPerDay'), value: pct(withinLimit, perDay.size), weight: 10, detail: i18n.t('discipline.ratioDays', { done: withinLimit, total: perDay.size }) });
  }

  const totalWeight = components.reduce((sum, component) => sum + component.weight, 0);
  const score = Math.round(components.reduce((sum, component) => sum + component.value * component.weight, 0) / totalWeight);
  return { score, sample: recent.length, components };
}

export function disciplineLevel(score: number): { label: string; tone: 'profit' | 'warn' | 'loss' } {
  if (score >= 80) return { label: i18n.t('discipline.good'), tone: 'profit' };
  if (score >= 60) return { label: i18n.t('discipline.fair'), tone: 'warn' };
  return { label: i18n.t('discipline.poor'), tone: 'loss' };
}
