import { describe, expect, it } from 'vitest';
import { buildImportPreview, parseTradeDate } from './importTrades';

describe('parseTradeDate', () => {
  it('parses dd/mm/yyyy hh:mm as local time', () => {
    expect(parseTradeDate('05/03/2026 14:30')).toBe(new Date(2026, 2, 5, 14, 30).toISOString());
  });

  it('rejects garbage', () => {
    expect(parseTradeDate('not a date')).toBeNull();
  });
});

describe('buildImportPreview', () => {
  const csv = [
    'STT,Tài sản,Ngày,Xu hướng M15,TF,Kết quả,BUY/SELL,Entry,R:R,Risk/Reward,Xác suất,2R,Ghi chú',
    '1,xauusd,05/03/2026 14:30,Tăng,M5,Thắng,BUY,2350.5,2,1:3,70%,x,ok',
    '2,EURUSD,06/03/2026,Giảm,M15,Thua,SELL,1.08,,1:2,,,',
    '3,,07/03/2026,,,,BUY,,,,,,',
  ].join('\n');
  const preview = buildImportPreview(csv, 'acc-1');

  it('maps Vietnamese headers including legacy "Xu hướng M15"', () => {
    expect(preview.trades).toHaveLength(1);
    expect(preview.trades[0]).toMatchObject({
      account_id: 'acc-1',
      asset: 'XAUUSD',
      result: 'win',
      side: 'buy',
      entry: 2350.5,
      rr_achieved: 2,
      risk_reward: 3,
      probability: 70,
      hit_2r: true,
      trend_small_tf: 'M15',
      trend_small: 'Tăng',
      timeframe: 'M5',
    });
  });

  it('reports row-level errors with line numbers', () => {
    expect(preview.errors).toEqual(['Dòng 3: lệnh đã đóng nhưng thiếu R:R', 'Dòng 4: thiếu Tài sản']);
  });
});
