import { formatSigned, formatSignedMoney } from './format';
import { toPercent } from './capital';

export type DisplayUnit = 'R' | 'money' | 'percent';

export function formatValue(value: number, unit: DisplayUnit, currency: string): string {
  if (unit === 'R') return formatSigned(value, 'R');
  if (unit === 'percent') return formatSigned(value, '%');
  return formatSignedMoney(value, currency);
}

export function pickValue(r: number, money: number, unit: DisplayUnit, capital: number): number {
  if (unit === 'R') return r;
  return unit === 'percent' ? toPercent(money, capital) : money;
}
