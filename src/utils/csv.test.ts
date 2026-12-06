import { describe, expect, it } from 'vitest';
import { parseCsv } from './csv';

describe('parseCsv', () => {
  it('handles quotes, escaped quotes and newlines inside cells', () => {
    expect(parseCsv('a,b\n"x, y","he said ""hi""\nok"\n')).toEqual([
      ['a', 'b'],
      ['x, y', 'he said "hi"\nok'],
    ]);
  });

  it('detects semicolon delimiter and strips BOM', () => {
    expect(parseCsv('﻿Tài sản;Ngày\r\nXAUUSD;01/02/2026')).toEqual([
      ['Tài sản', 'Ngày'],
      ['XAUUSD', '01/02/2026'],
    ]);
  });

  it('skips blank lines', () => {
    expect(parseCsv('a\n\n\nb\n')).toEqual([['a'], ['b']]);
  });
});
