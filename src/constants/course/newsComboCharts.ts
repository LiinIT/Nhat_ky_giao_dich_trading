import type { ChartSlide } from '../../types/course';
import { buildPath, leg } from '../../utils/pathCandles';

function newsSweepMss(): ChartSlide[] {
  const p = buildPath({
    start: 105,
    noise: 0.35,
    legs: [
      leg(105.6, 6), leg(104.6, 6, { name: 'rangeLow', low: 104.4 }), leg(105.8, 6, { name: 'rangeHigh', high: 106 }), leg(104.9, 6), leg(105.5, 5),
      leg(107.6, 1, { name: 'spike', high: 108.2, low: 105.2 }), leg(106, 2, { name: 'hl', low: 105.8 }), leg(107, 2, { high: 107.2 }),
      leg(105.2, 1, { name: 'mss', high: 107, low: 105 }), leg(104.8, 1, { low: 104.5, high: 105.4 }), leg(104.6, 2), leg(106, 4, { name: 'entry', high: 106.2 }),
      leg(104, 6), leg(102.6, 6, { name: 'tp', low: 102.4 }), leg(103.2, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M5 — Tin ra → spike quét → MSS → FVG (bán vàng)',
      caption: 'NFP mạnh hơn dự báo nhưng vàng giật lên trước, quét đỉnh vùng đi ngang trước tin. Sau đó MSS giảm để lại FVG → bán khi giá hồi, mục tiêu đáy vùng.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 106, from: i('rangeHigh'), to: i('spike'), label: 'Đỉnh vùng trước tin', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('spike'), price: 108.2, label: '1. Spike quét', tone: 'bear' },
        { kind: 'line', price: 105.8, from: i('hl'), to: i('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('mss'), price: 104.3, label: '2. MSS', tone: 'accent', below: true },
        { kind: 'zone', from: i('mss'), to: i('entry') + 2, top: 106, bottom: 105.4, label: '3. FVG', tone: 'bear' },
        { kind: 'mark', at: i('entry'), price: 106.4, label: '4. Entry', tone: 'bear' },
        { kind: 'line', price: 108.5, from: i('spike'), to: i('entry') + 6, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 104.4, from: i('rangeLow'), label: 'Đáy vùng (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function newsCandleHalf(): ChartSlide[] {
  const p = buildPath({
    start: 100,
    noise: 0.35,
    legs: [
      leg(100.6, 6), leg(99.7, 6, { low: 99.5 }), leg(100.5, 6), leg(99.9, 6),
      leg(104, 1, { name: 'news', low: 99.4, high: 104.4 }), leg(104.8, 2, { high: 105 }), leg(103, 4), leg(102.1, 3, { name: 'entry', low: 101.9 }),
      leg(103.4, 2), leg(105.6, 5, { name: 'break', high: 105.8 }), leg(104.6, 3), leg(107.5, 6), leg(109.2, 5, { name: 'tp', high: 109.5 }), leg(108.4, 3), leg(107.8, 4), leg(108.6, 4),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M5 — Nến tin → hồi 50% → theo hướng thật (mua Nasdaq)',
      caption: 'CPI thấp hơn dự báo, nến tin tăng mạnh. Giá hồi đúng 50% nến tin và giữ được → mua, cắt lỗ dưới đáy nến tin, mục tiêu bằng một lần chiều dài nến tin.',
      candles: p.candles,
      annotations: [
        { kind: 'divider', at: i('news'), label: 'Ra tin' },
        { kind: 'line', price: 104.4, from: i('news'), to: i('break'), label: 'Đỉnh nến tin', tone: 'muted', dashed: true },
        { kind: 'line', price: 101.9, from: i('news'), to: i('entry') + 4, label: '50% nến tin', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('entry'), price: 101.7, label: 'Entry', tone: 'bull', below: true },
        { kind: 'line', price: 99.2, from: i('news'), to: i('entry') + 6, label: 'SL (dưới đáy nến tin)', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('break'), price: 106.1, label: 'Phá đỉnh nến tin', tone: 'bull' },
        { kind: 'mark', at: i('tp'), price: 109.8, label: 'TP = đỉnh + 1× nến tin', tone: 'bull' },
      ],
    },
  ];
}

function fomcNextDay(): ChartSlide[] {
  const p = buildPath({
    start: 100,
    noise: 0.45,
    legs: [
      leg(100.8, 5), leg(100, 5), leg(100.6, 4),
      leg(103.2, 1, { name: 'fomc', high: 103.8, low: 100.2 }), leg(98.4, 1, { name: 'pressLow', high: 103.4, low: 97.8 }), leg(100.6, 2), leg(99.6, 3), leg(100.4, 3, { name: 'nightEnd' }),
      leg(101, 4), leg(100.2, 4), leg(101.2, 4, { name: 'asiaEnd' }),
      leg(102.8, 3), leg(102.1, 2, { name: 'hl', low: 101.9 }), leg(103.5, 2, { name: 'sweep', high: 104.4 }), leg(102.4, 2),
      leg(101.4, 1, { name: 'mss', low: 101.2, high: 102.4 }), leg(101, 1), leg(102.3, 3, { name: 'entry', high: 102.5 }), leg(100, 5),
      leg(98.2, 6, { name: 'tp', low: 97.9 }), leg(98.8, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — Biên đêm FOMC → quét ngày hôm sau → MSS',
      caption: 'Đêm FOMC giá giật hai chiều tạo biên rộng; không giao dịch. Hôm sau đầu London giá quét đỉnh biên rồi MSS giảm → bán, mục tiêu đáy biên FOMC.',
      candles: p.candles,
      annotations: [
        { kind: 'divider', at: i('fomc'), label: 'FOMC 14:00 NY' },
        { kind: 'zone', from: i('fomc'), to: i('nightEnd'), top: 103.8, bottom: 97.8, label: 'Biên đêm FOMC', tone: 'muted' },
        { kind: 'mark', at: i('sweep'), price: 104.4, label: '1. Quét', tone: 'bear' },
        { kind: 'line', price: 101.9, from: i('hl'), to: i('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('mss'), price: 100.9, label: '2. MSS', tone: 'accent', below: true },
        { kind: 'mark', at: i('entry'), price: 102.8, label: '3. Entry', tone: 'bear' },
        { kind: 'line', price: 104.7, from: i('sweep'), to: i('entry') + 5, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 97.8, from: i('pressLow'), label: 'Đáy biên FOMC (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

export const NEWS_COMBO_SLIDES: Record<string, ChartSlide[]> = {
  'news-sweep-mss': newsSweepMss(),
  'news-candle-half': newsCandleHalf(),
  'fomc-next-day': fomcNextDay(),
};
