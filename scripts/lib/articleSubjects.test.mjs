import { describe, expect, it } from 'vitest';
import { detectSubjects } from './articleSubjects.mjs';

describe('detectSubjects', () => {
  it('finds Vietnamese subjects in order of appearance', () => {
    expect(detectSubjects('Giá vàng giảm mạnh khi đồng USD mạnh lên')).toEqual([
      { asset: 'XAUUSD', label: 'Vàng' },
      { asset: 'DXY', label: 'USD' },
    ]);
  });

  it('finds English subjects and respects word boundaries', () => {
    expect(detectSubjects('Bitcoin jumps above $100K')).toEqual([{ asset: 'BTCUSD', label: 'Bitcoin' }]);
    expect(detectSubjects('Ethereal design wins award')).toEqual([]);
  });

  it('maps stock market headlines', () => {
    expect(detectSubjects('VN-Index vượt 1.300 điểm')[0].asset).toBe('VNINDEX');
    expect(detectSubjects('Phố Wall đỏ lửa')[0].asset).toBe('US500');
  });

  it('ignores USD used as a money unit and single-company stock news', () => {
    expect(detectSubjects('Qatar mất hàng tỷ USD vì eo biển Hormuz')).toEqual([]);
    expect(detectSubjects('Giá vàng thế giới tiếp tục tăng, lên sát 3.800 USD')).toEqual([{ asset: 'XAUUSD', label: 'Vàng' }]);
    expect(detectSubjects('Chứng khoán Bảo Minh bổ nhiệm Quyền Tổng Giám đốc')).toEqual([]);
  });

  it('returns nothing for headlines without a tradable subject', () => {
    expect(detectSubjects('Lạm phát giảm trong tháng 11')).toEqual([]);
  });
});
