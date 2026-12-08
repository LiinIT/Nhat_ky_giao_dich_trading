import { describe, expect, it } from 'vitest';
import { COMBO_DISTINCTIONS, COMBOS, COURSE_MODULES, GLOSSARY, TRADING_PROCESS, TRADING_PROCESS_EXAMPLE } from '../constants/course';
import { COURSE_EN } from './locales/en/course';
import { translateCourseData } from './localizeCourse';

const VIETNAMESE_LETTERS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const COURSE_DATA = [COURSE_MODULES, COMBOS, TRADING_PROCESS, TRADING_PROCESS_EXAMPLE, GLOSSARY, COMBO_DISTINCTIONS];

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => collectStrings(item, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((child) => collectStrings(child, out));
  return out;
}

describe('translateCourseData', () => {
  it('leaves no Vietnamese text in the English course apart from stored data values', () => {
    const english = translateCourseData(COURSE_DATA, COURSE_EN);
    const leftovers = collectStrings(english).filter((text) => VIETNAMESE_LETTERS.test(text));
    const storedValues = new Set(collectStrings(COURSE_DATA.map((data) => collectKeys(data, ['journalFactor', 'level', 'direction']))));
    expect([...new Set(leftovers)].filter((text) => !storedValues.has(text))).toEqual([]);
  });

  it('keeps ids and stored values untouched', () => {
    const english = translateCourseData(COMBOS, COURSE_EN);
    expect(english.map((combo) => [combo.id, combo.level])).toEqual(COMBOS.map((combo) => [combo.id, combo.level]));
    expect(english[0].name).not.toBe(COMBOS[0].name);
  });
});

function collectKeys(value: unknown, keys: string[], out: unknown[] = []): unknown[] {
  if (Array.isArray(value)) value.forEach((item) => collectKeys(item, keys, out));
  else if (value && typeof value === 'object')
    for (const [key, child] of Object.entries(value)) (keys.includes(key) ? out.push(child) : collectKeys(child, keys, out));
  return out;
}
