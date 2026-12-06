import { describe, expect, it } from 'vitest';
import { CUSTOM_PATTERN_GROUP, volatilityPatternOptions } from './volatilityPatterns';

describe('volatilityPatternOptions', () => {
  it('lists built-in patterns grouped by methodology, then custom ones', () => {
    const options = volatilityPatternOptions(['Mẫu riêng', 'breakout'], 'Mẫu cũ');
    expect(options.find((option) => option.value === 'Silver Bullet')?.group).toBe('ICT');
    const custom = options.filter((option) => option.group === CUSTOM_PATTERN_GROUP).map((option) => option.value);
    expect(custom).toEqual(['Mẫu riêng', 'Mẫu cũ']);
  });

  it('has unique values', () => {
    const values = volatilityPatternOptions([], '').map((option) => option.value.toLowerCase());
    expect(new Set(values).size).toBe(values.length);
  });
});
