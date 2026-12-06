// Một nguồn duy nhất cho logo: dùng cho header, trang đăng nhập và favicon (theo theme).
type IconNode = ['path', { d: string }] | ['rect', { x: number; y: number; width: number; height: number; rx: number }];

export const APP_ICON_NODES: IconNode[] = [
  ['path', { d: 'M9 5v4' }],
  ['rect', { x: 7, y: 9, width: 4, height: 6, rx: 1 }],
  ['path', { d: 'M9 15v2' }],
  ['path', { d: 'M17 3v2' }],
  ['rect', { x: 15, y: 5, width: 4, height: 8, rx: 1 }],
  ['path', { d: 'M17 13v3' }],
  ['path', { d: 'M3 3v16a2 2 0 0 0 2 2h16' }],
];

export const APP_ICON_BACKGROUND_ACCENT_RATIO = 0.2;
const CANVAS = 64;
const GLYPH_SCALE = 1.5;
const GLYPH_OFFSET = (CANVAS - 24 * GLYPH_SCALE) / 2;

function parseHex(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? [...value].map((char) => char + char).join('') : value;
  return [0, 2, 4].map((index) => parseInt(full.slice(index, index + 2), 16)) as [number, number, number];
}

export function mixHex(foreground: string, background: string, ratio: number): string {
  const fg = parseHex(foreground);
  const bg = parseHex(background);
  return `#${fg.map((channel, index) => Math.round(channel * ratio + bg[index] * (1 - ratio)).toString(16).padStart(2, '0')).join('')}`;
}

export function buildAppIconSvg(background: string, foreground: string): string {
  const shapes = APP_ICON_NODES.map(([tag, attrs]) =>
    `<${tag} ${Object.entries(attrs).map(([key, value]) => `${key}="${value}"`).join(' ')}/>`,
  ).join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS} ${CANVAS}">` +
    `<rect width="${CANVAS}" height="${CANVAS}" rx="16" fill="${background}"/>` +
    `<g transform="translate(${GLYPH_OFFSET} ${GLYPH_OFFSET}) scale(${GLYPH_SCALE})" fill="none" stroke="${foreground}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</g>` +
    `</svg>`
  );
}
