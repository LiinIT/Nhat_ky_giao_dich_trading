import { describe, expect, it } from 'vitest';
import { FOREX_SESSIONS, formatVnClock, sessionWindow, zonedTimeToUtc } from './marketSessions';

const [sydney, , london, newYork] = FOREX_SESSIONS;

describe('zonedTimeToUtc', () => {
  it('handles DST for New York and London', () => {
    expect(new Date(zonedTimeToUtc(2026, 7, 15, 8, 'America/New_York')).toISOString()).toBe('2026-07-15T12:00:00.000Z');
    expect(new Date(zonedTimeToUtc(2026, 1, 15, 8, 'America/New_York')).toISOString()).toBe('2026-01-15T13:00:00.000Z');
    expect(new Date(zonedTimeToUtc(2026, 7, 15, 8, 'Europe/London')).toISOString()).toBe('2026-07-15T07:00:00.000Z');
  });
});

describe('sessionWindow', () => {
  it('maps London open to 14:00 VN in summer and 15:00 VN in winter', () => {
    const summerNoon = Date.parse('2026-07-15T05:00:00Z');
    expect(formatVnClock(sessionWindow(london, summerNoon).start)).toBe('14:00');
    const winterNoon = Date.parse('2026-01-14T05:00:00Z');
    expect(formatVnClock(sessionWindow(london, winterNoon).start)).toBe('15:00');
  });

  it('reports open state during the session', () => {
    const duringNy = Date.parse('2026-07-15T15:00:00Z');
    expect(sessionWindow(newYork, duringNy).isOpen).toBe(true);
    expect(sessionWindow(sydney, duringNy).isOpen).toBe(false);
  });

  it('skips the weekend: Saturday points to Monday open', () => {
    const saturday = Date.parse('2026-07-18T12:00:00Z');
    const window = sessionWindow(london, saturday);
    expect(window.isOpen).toBe(false);
    expect(new Date(window.start).toISOString()).toBe('2026-07-20T07:00:00.000Z');
  });
});
