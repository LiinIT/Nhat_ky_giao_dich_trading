import { currentIntlLocale } from '../i18n';

const NUMBER_OPTIONS: Intl.NumberFormatOptions = { maximumFractionDigits: 2 };
const PRICE_OPTIONS: Intl.NumberFormatOptions = { maximumFractionDigits: 8 };
const formatterCache = new Map<string, Intl.NumberFormat>();

function localeFormatter(kind: 'number' | 'price'): Intl.NumberFormat {
  const locale = currentIntlLocale();
  const key = `${kind}:${locale}`;
  const cached = formatterCache.get(key);
  if (cached) return cached;
  const formatter = new Intl.NumberFormat(locale, kind === 'number' ? NUMBER_OPTIONS : PRICE_OPTIONS);
  formatterCache.set(key, formatter);
  return formatter;
}

export function formatNumber(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : localeFormatter('number').format(value);
}

export function formatPrice(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : localeFormatter('price').format(value);
}

export function formatSigned(value: number | null | undefined, suffix = ''): string {
  if (value === null || value === undefined) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${localeFormatter('number').format(value)}${suffix}`;
}

export function formatPercent(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : `${localeFormatter('number').format(value)}%`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(currentIntlLocale());
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(currentIntlLocale(), { dateStyle: 'short', timeStyle: 'short' });
}

export function toDateTimeLocal(iso: string): string {
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function valueTone(value: number | null | undefined): string {
  if (!value) return 'text-muted';
  return value > 0 ? 'text-profit' : 'text-loss';
}

function signOf(value: number): string {
  if (value > 0) return '+';
  return value < 0 ? '-' : '';
}

const moneyFormatter = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatSignedMoney(value: number | null | undefined, currency = 'USD'): string {
  if (value === null || value === undefined) return '—';
  const amount = moneyFormatter.format(Math.abs(value));
  const sign = signOf(value);
  return currency.toUpperCase() === 'USD' ? `${sign}$${amount}` : `${sign}${amount} ${currency.toUpperCase()}`;
}

const compactFormatter = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export function formatCompactMoney(value: number, currency = 'USD'): string {
  const amount = compactFormatter.format(Math.abs(value));
  const sign = signOf(value);
  return currency.toUpperCase() === 'USD' ? `${sign}$${amount}` : `${sign}${amount} ${currency.toUpperCase()}`;
}
