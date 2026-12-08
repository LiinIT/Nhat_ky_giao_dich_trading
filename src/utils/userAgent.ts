const BROWSERS: [RegExp, string][] = [
  [/Edg\//, 'Edge'],
  [/OPR\/|Opera/, 'Opera'],
  [/CocoaBot|Zalo/i, 'Zalo'],
  [/Firefox\//, 'Firefox'],
  [/CriOS\/|Chrome\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad|iPod/, 'iOS'],
  [/Android/, 'Android'],
  [/Windows/, 'Windows'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Linux/, 'Linux'],
];

const firstMatch = (value: string, patterns: [RegExp, string][]) => patterns.find(([pattern]) => pattern.test(value))?.[1];

/** "Chrome · macOS" từ chuỗi User-Agent; không nhận ra thì trả "—". */
export function describeUserAgent(userAgent: string | null | undefined): string {
  if (!userAgent) return '—';
  const parts = [firstMatch(userAgent, BROWSERS), firstMatch(userAgent, SYSTEMS)].filter(Boolean);
  return parts.length ? parts.join(' · ') : '—';
}
