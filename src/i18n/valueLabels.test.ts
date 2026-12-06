import { afterEach, describe, expect, it } from 'vitest';
import { ENTRY_FACTOR_GROUPS } from '../constants/entryFactorGroups';
import { DEFAULT_OPTIONS } from '../constants/options';
import { EMOTION_TAGS } from '../constants/vent';
import { CUSTOM_PATTERN_GROUP, PATTERN_GROUPS } from '../constants/volatilityPatterns';
import { i18n } from '.';
import { displayValue, hasEnglishLabel } from './valueLabels';

const VIETNAMESE_LETTERS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

describe('displayValue', () => {
  afterEach(() => i18n.changeLanguage('vi'));

  it('keeps stored values in Vietnamese mode and translates them in English mode', async () => {
    expect(displayValue('Bình tĩnh')).toBe('Bình tĩnh');
    await i18n.changeLanguage('en');
    expect(displayValue('Bình tĩnh')).toBe('Calm');
    expect(displayValue('Setup riêng')).toBe('Setup riêng');
  });

  it('has an English label for every built-in value written in Vietnamese', () => {
    const builtIn = [
      ...ENTRY_FACTOR_GROUPS.flatMap((group) => [group.label, ...group.factors]),
      ...DEFAULT_OPTIONS.trends,
      ...DEFAULT_OPTIONS.psychology,
      ...PATTERN_GROUPS.flatMap((group) => [group.label, ...group.patterns]),
      CUSTOM_PATTERN_GROUP,
      ...EMOTION_TAGS,
    ];
    expect(builtIn.filter((value) => VIETNAMESE_LETTERS.test(value) && !hasEnglishLabel(value))).toEqual([]);
  });
});
