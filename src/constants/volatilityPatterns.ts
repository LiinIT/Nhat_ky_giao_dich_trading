import type { ComboOption } from '../components/form/Combobox';

export const CUSTOM_PATTERN_GROUP = 'Của bạn';

export const PATTERN_GROUPS: { label: string; patterns: string[] }[] = [
  { label: 'Price Action', patterns: ['Breakout', 'Pullback', 'Reversal (đảo chiều)', 'Range / Sideway', 'Fake breakout', 'Trend continuation', 'Nén giá → bung'] },
  { label: 'SMC', patterns: ['Liquidity grab → đảo chiều', 'BOS → tiếp diễn', 'CHoCH → đảo chiều', 'Retest Order Block', 'Lấp FVG', 'Quét EQH/EQL'] },
  { label: 'ICT', patterns: ['Judas Swing', 'Silver Bullet', 'Turtle Soup', 'MSS + FVG', 'OTE pullback', 'Breaker retest'] },
  { label: 'PO3 / AMD', patterns: ['Accumulation → Manipulation → Distribution', 'Phá Asian range', 'London reversal', 'New York continuation', 'New York reversal'] },
  { label: 'Wyckoff', patterns: ['Wyckoff accumulation', 'Wyckoff distribution', 'Spring', 'UTAD'] },
  { label: 'Biến động', patterns: ['Giãn biên (expansion)', 'Co biên (contraction)', 'Spike tin tức', 'Gap mở cửa', 'Biến động thấp / trôi giá'] },
];

export function volatilityPatternOptions(customPatterns: string[], current: string): ComboOption[] {
  const builtIn = PATTERN_GROUPS.flatMap((group) => group.patterns.map((pattern) => ({ value: pattern, label: pattern, group: group.label })));
  const known = new Set(builtIn.map((option) => option.value.toLowerCase()));
  const custom = [...new Set([...customPatterns, current].filter(Boolean))]
    .filter((pattern) => !known.has(pattern.toLowerCase()))
    .map((pattern) => ({ value: pattern, label: pattern, group: CUSTOM_PATTERN_GROUP }));
  return [...builtIn, ...custom];
}
