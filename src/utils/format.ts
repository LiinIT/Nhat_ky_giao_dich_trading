const numberFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const priceFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 8 });

export function formatNumber(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : numberFormatter.format(value);
}

export function formatPrice(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : priceFormatter.format(value);
}

export function formatSigned(value: number | null | undefined, suffix = ''): string {
  if (value === null || value === undefined) return '—';
  const sign = value > 0 ? '+' : '';
  return `${sign}${numberFormatter.format(value)}${suffix}`;
}

export function formatPercent(value: number | null | undefined): string {
  return value === null || value === undefined ? '—' : `${numberFormatter.format(value)}%`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('vi-VN');
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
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
