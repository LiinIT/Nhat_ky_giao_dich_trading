import type { NewsItem } from '../types/news';
import { eventPriority, type EventPriority } from './eventPriority';
import { marketLean } from './polymarketMatch';
import { releaseScenarios, type Move } from './releaseImpact';

export type TradeAction = 'buy' | 'sell' | 'neutral';

export interface AssetSignals {
  gold: TradeAction;
  nasdaq: TradeAction;
  note: string;
  isDirect: boolean;
}

export interface EventSignal {
  priority: EventPriority | null;
  assets: AssetSignals | null;
}

const ACTION_BY_MOVE: Record<Move, TradeAction> = { up: 'buy', down: 'sell', flat: 'neutral' };

function crowdPriority(event: NewsItem): EventPriority | null {
  const market = event.data.polymarket;
  if (!market || !event.currency || event.currency === 'All' || event.data.actual) return null;
  const { lean, basis } = marketLean({ eventTitle: event.title, forecast: event.data.forecast, actual: undefined, outcomes: market.outcomes });
  if (basis !== 'crowd' || lean === 'inline') return null;
  return { strength: lean === 'stronger' ? 'strong' : 'weak', currency: event.currency, basis: 'crowd' };
}

function resolvePriority(event: NewsItem, includeAi: boolean): EventPriority | null {
  const base = eventPriority(event, includeAi);
  if (base && (base.basis === 'actual' || base.basis === 'ai')) return base;
  return crowdPriority(event) ?? base;
}

export function assetSignals(event: NewsItem, priority: EventPriority | null): AssetSignals | null {
  if (!priority) return null;
  const scenarios = releaseScenarios(event.title, event.currency);
  const isHigherThanExpected = (priority.strength === 'strong') !== (scenarios.category === 'unemployment');
  const impact = isHigherThanExpected ? scenarios.higher : scenarios.lower;
  return { gold: ACTION_BY_MOVE[impact.gold], nasdaq: ACTION_BY_MOVE[impact.nasdaq], note: impact.note, isDirect: scenarios.isDirect };
}

export function eventSignal(event: NewsItem, includeAi: boolean): EventSignal {
  const priority = resolvePriority(event, includeAi);
  return { priority, assets: assetSignals(event, priority) };
}
