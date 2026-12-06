import { describe, expect, it } from 'vitest';
import { cellToText, detectFormat } from './importFile';

describe('cellToText', () => {
  it('formats Excel dates in MT5 style using UTC components', () => {
    expect(cellToText(new Date(Date.UTC(2026, 11, 1, 10, 15, 0)))).toBe('2026.12.01 10:15:00');
    expect(cellToText(2650.5)).toBe('2650.5');
    expect(cellToText(null)).toBe('');
  });
});

describe('detectFormat', () => {
  it('recognises MT5 position rows regardless of headers', () => {
    const mt5Rows = [
      ['Thời gian', 'Vị thế', 'Mã', 'Loại'],
      ['2026.12.01 10:15:00', '5012345', 'XAUUSD', 'buy', '0.1', '2650.5', '2640.5', '2680.5', '2026.12.01 14:20:11', '2670.5', '-0.7', '0', '200'],
    ];
    expect(detectFormat(mt5Rows)).toBe('mt5');
    expect(detectFormat([['Tài sản', 'Ngày'], ['XAUUSD', '01/12/2026']])).toBe('journal');
  });
});
