import { i18n } from '../i18n';
export const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';
const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const WEEKEND_DAYS = new Set([0, 6]);

export interface SessionDefinition {
  id: string;
  name: string;
  timeZone: string;
  openHour: number;
  closeHour: number;
  colorVar: string;
}

export const FOREX_SESSIONS: SessionDefinition[] = [
  { id: 'sydney', name: 'Sydney', timeZone: 'Australia/Sydney', openHour: 7, closeHour: 16, colorVar: '--color-tertiary' },
  { id: 'tokyo', name: 'Tokyo', timeZone: 'Asia/Tokyo', openHour: 9, closeHour: 18, colorVar: '--color-warn' },
  { id: 'london', name: 'London', timeZone: 'Europe/London', openHour: 8, closeHour: 17, colorVar: '--color-accent' },
  { id: 'newyork', name: 'New York', timeZone: 'America/New_York', openHour: 8, closeHour: 17, colorVar: '--color-profit' },
];

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  weekday: number;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatterCache.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      weekday: 'short',
    });
    formatterCache.set(timeZone, formatter);
  }
  return formatter;
}

const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

export function zonedParts(instant: number, timeZone: string): ZonedParts {
  const parts = Object.fromEntries(formatterFor(timeZone).formatToParts(instant).map((part) => [part.type, part.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour),
    minute: Number(parts.minute),
    weekday: WEEKDAY_INDEX[parts.weekday] ?? 0,
  };
}

function offsetMs(instant: number, timeZone: string): number {
  const p = zonedParts(instant, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
  return asUtc - Math.floor(instant / MINUTE_MS) * MINUTE_MS;
}

export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  timeZone: string,
  minute = 0,
  second = 0,
): number {
  const guess = Date.UTC(year, month - 1, day, hour, minute, second);
  const firstOffset = offsetMs(guess, timeZone);
  const candidate = guess - firstOffset;
  const secondOffset = offsetMs(candidate, timeZone);
  return secondOffset === firstOffset ? candidate : guess - secondOffset;
}

export interface SessionWindow {
  session: SessionDefinition;
  start: number;
  end: number;
  isOpen: boolean;
}

export function sessionWindow(session: SessionDefinition, now: number): SessionWindow {
  const windows: { start: number; end: number }[] = [];
  for (let dayOffset = -1; dayOffset <= 7; dayOffset += 1) {
    const local = zonedParts(now + dayOffset * DAY_MS, session.timeZone);
    if (WEEKEND_DAYS.has(local.weekday)) continue;
    windows.push({
      start: zonedTimeToUtc(local.year, local.month, local.day, session.openHour, session.timeZone),
      end: zonedTimeToUtc(local.year, local.month, local.day, session.closeHour, session.timeZone),
    });
  }
  const next = windows.filter((window) => window.end > now).sort((a, b) => a.start - b.start)[0];
  return { session, start: next.start, end: next.end, isOpen: next.start <= now && now < next.end };
}

export function vnMinutesOfDay(instant: number): number {
  const p = zonedParts(instant, VN_TIME_ZONE);
  return p.hour * 60 + p.minute;
}

export function formatVnClock(instant: number): string {
  const p = zonedParts(instant, VN_TIME_ZONE);
  return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

export function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / MINUTE_MS));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return i18n.t('time.daysHoursShort', { days, hours });
  if (hours > 0) return `${hours}h${String(minutes).padStart(2, '0')}`;
  return i18n.t('time.minutes', { n: minutes });
}

export function openSessionNames(windows: SessionWindow[]): string[] {
  return windows.filter((window) => window.isOpen).map((window) => window.session.name);
}
