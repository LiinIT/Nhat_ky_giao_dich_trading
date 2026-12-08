import type { ChartSlide } from '../../types/course';
import { buildPath, leg } from '../../utils/pathCandles';

function volumeBreakoutRetest(): ChartSlide[] {
  const p = buildPath({
    start: 100,
    noise: 0.35,
    seed: 11,
    legs: [
      leg(101.6, 6, { volume: 0.9 }), leg(100.2, 6, { name: 'rangeLow', low: 100, volume: 0.8 }), leg(101.8, 6, { name: 'rangeHigh', high: 102, volume: 0.9 }),
      leg(100.6, 6, { volume: 0.8 }), leg(101.5, 5, { volume: 0.9 }),
      leg(103.6, 1, { name: 'break', high: 103.8, low: 101.4, volume: 1, endVolume: 2.7 }), leg(104.4, 2, { high: 104.6, volume: 1.6 }),
      leg(102.3, 5, { name: 'retest', low: 102.1, volume: 0.6, endVolume: 0.4 }), leg(103.4, 1, { name: 'entry', volume: 1, endVolume: 1.7 }),
      leg(105.2, 5, { volume: 1.4 }), leg(104.5, 3, { volume: 0.8 }), leg(106.8, 5, { name: 'tp', high: 107, volume: 1.4 }), leg(106.2, 3, { volume: 0.9 }),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M15 — Phá vỡ volume lớn → retest volume cạn (mua)',
      caption: 'Vùng đi ngang volume thấp. Nến phá đỉnh vùng có volume gần gấp 3 MA; nhịp retest về đỉnh vùng cũ volume cạn dần. Nến tăng volume vượt MA tại retest → mua.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 102, from: i('rangeHigh'), to: i('entry') + 2, label: 'Đỉnh vùng', tone: 'muted', dashed: true },
        { kind: 'line', price: 100, from: i('rangeLow'), to: i('break'), label: 'Đáy vùng', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('break'), price: 104, label: '1. Phá', tone: 'bull' },
        { kind: 'mark', at: i('retest'), price: 101.2, label: '2. Retest', tone: 'bull', below: true },
        { kind: 'mark', at: i('entry'), price: 103.8, label: '3. Entry', tone: 'bull' },
        { kind: 'line', price: 101.6, from: i('retest'), to: i('entry') + 6, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 107.3, label: 'TP', tone: 'bull' },
        { kind: 'volumeMark', at: i('break'), label: 'Volume phá', tone: 'bull' },
        { kind: 'volumeMark', at: i('retest'), label: 'Cạn', tone: 'muted' },
      ],
    },
  ];
}

function volumeClimaxReversal(): ChartSlide[] {
  const p = buildPath({
    start: 112,
    noise: 0.4,
    seed: 5,
    legs: [
      leg(110.4, 6, { volume: 1 }), leg(111, 3, { volume: 0.8 }), leg(108.6, 6, { volume: 1.2 }), leg(109.2, 3, { volume: 0.8 }),
      leg(106.6, 6, { volume: 1.3 }), leg(107, 2, { volume: 0.9 }),
      leg(103.6, 1, { name: 'sc', high: 106.9, low: 102.4, volume: 1, endVolume: 3.2 }), leg(106.6, 4, { name: 'ar', high: 106.9, volume: 1.6 }),
      leg(105, 4, { volume: 0.9 }), leg(105.9, 3, { volume: 0.8 }),
      leg(103, 4, { name: 'test', low: 102.6, volume: 0.6, endVolume: 0.45 }), leg(104.3, 2, { volume: 1.1 }), leg(103.7, 2, { name: 'hl', low: 103.5, volume: 0.7 }),
      leg(106.9, 1, { name: 'choch', high: 107.2, volume: 1, endVolume: 2.1 }), leg(105.8, 3, { name: 'entry', low: 105.6, volume: 0.8 }),
      leg(108.4, 5, { volume: 1.3 }), leg(110.2, 5, { name: 'tp', high: 110.4, volume: 1.2 }), leg(109.4, 3, { volume: 0.8 }),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — Selling climax → test volume thấp → CHoCH (mua vàng)',
      caption: 'Sau nhịp giảm dài, nến SC rộng nhất với volume cao nhất. Giá bật (AR), rồi test lại đáy với volume chỉ bằng một phần nhỏ → phe bán cạn. Phá đỉnh AR (CHoCH) có volume lớn → mua khi giá hồi.',
      candles: p.candles,
      annotations: [
        { kind: 'mark', at: i('sc'), price: 102, label: '1. SC', tone: 'bull', below: true },
        { kind: 'line', price: 106.9, from: i('ar'), to: i('choch'), label: 'Đỉnh AR', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('test'), price: 102.2, label: '2. Test', tone: 'bull', below: true },
        { kind: 'mark', at: i('choch'), price: 107.6, label: '3. CHoCH', tone: 'accent' },
        { kind: 'mark', at: i('entry'), price: 105.2, label: '4. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 102.2, from: i('test'), to: i('entry') + 6, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 110.8, label: 'TP', tone: 'bull' },
        { kind: 'volumeMark', at: i('sc'), label: 'Climax', tone: 'bull' },
        { kind: 'volumeMark', at: i('test'), label: 'Cạn', tone: 'muted' },
        { kind: 'volumeMark', at: i('choch'), label: 'Xác nhận', tone: 'accent' },
      ],
    },
  ];
}

function volumeTrendPullback(): ChartSlide[] {
  const p = buildPath({
    start: 100,
    noise: 0.35,
    seed: 3,
    legs: [
      leg(100.8, 5, { volume: 0.9 }), leg(103.6, 6, { name: 'impulse1', high: 103.8, volume: 1.5 }), leg(102.4, 5, { volume: 0.7 }),
      leg(105.6, 6, { name: 'impulse2', high: 105.8, volume: 1.5, endVolume: 2.1 }),
      leg(103.8, 6, { name: 'noSupply', low: 103.6, volume: 0.7, endVolume: 0.35 }), leg(104.9, 1, { name: 'entry', volume: 1, endVolume: 1.8 }),
      leg(107.4, 6, { volume: 1.5 }), leg(108.6, 4, { name: 'tp', high: 108.8, volume: 1.2 }),
      leg(107.6, 4, { volume: 0.8 }), leg(108.2, 3, { volume: 0.9 }), leg(107.8, 4, { volume: 0.8 }),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M15 — Xu hướng tăng: hồi volume cạn (No supply) → vào thuận xu hướng',
      caption: 'Nhịp đẩy volume trên MA, nhịp hồi volume dưới MA. Cuối nhịp hồi có nến giảm hẹp volume thấp nhất (No supply) ngay đỉnh nhịp trước. Nến tăng volume vượt MA phá đỉnh nến đó → mua.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 103.8, from: i('impulse1'), to: i('entry') + 7, label: 'Đỉnh cũ → hỗ trợ', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('impulse2'), price: 106.1, label: '1. Đẩy', tone: 'bull' },
        { kind: 'mark', at: i('noSupply'), price: 103.3, label: '2. No supply', tone: 'bull', below: true },
        { kind: 'mark', at: i('entry'), price: 105.3, label: '3. Entry', tone: 'bull' },
        { kind: 'line', price: 103.3, from: i('noSupply'), to: i('entry') + 6, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 109.1, label: 'TP', tone: 'bull' },
        { kind: 'volumeMark', at: i('impulse2'), label: 'Đẩy mạnh', tone: 'bull' },
        { kind: 'volumeMark', at: i('noSupply'), label: 'Thấp nhất', tone: 'muted' },
      ],
    },
  ];
}

function wyckoffJacBuec(): ChartSlide[] {
  const p = buildPath({
    start: 120,
    noise: 0.4,
    seed: 17,
    legs: [
      leg(116, 4, { volume: 1 }), leg(112.6, 1, { name: 'ps', low: 112, high: 116.2, endVolume: 2.1 }), leg(114.4, 3, { volume: 0.9 }),
      leg(105, 4, { volume: 1.4 }), leg(102.4, 1, { name: 'sc', low: 100.5, high: 105.4, endVolume: 3.3 }),
      leg(110, 4, { name: 'ar', high: 110.6, volume: 1.5 }), leg(103.4, 4, { name: 'st', low: 102.8, volume: 0.9 }),
      leg(108.6, 4, { volume: 0.7 }), leg(104, 4, { volume: 0.6 }), leg(109.6, 4, { name: 'utB', high: 110.2, volume: 0.55 }), leg(104.6, 4, { volume: 0.45 }),
      leg(106.4, 3, { volume: 0.35 }), leg(103.8, 2, { name: 'phaseB', volume: 0.3 }),
      leg(101.6, 1, { name: 'spring', low: 99.6, high: 104, endVolume: 1.4 }), leg(104.6, 2, { volume: 1 }), leg(102.4, 2, { name: 'test', low: 102, volume: 0.45, endVolume: 0.25 }),
      leg(107.6, 3, { volume: 1.4 }), leg(112.4, 2, { name: 'jac', high: 112.8, volume: 1.9, endVolume: 2.6 }),
      leg(110.9, 4, { name: 'buec', low: 110.7, volume: 0.45, endVolume: 0.3 }), leg(111.8, 1, { name: 'entry', volume: 1, endVolume: 1.5 }),
      leg(116, 4, { volume: 1.6 }), leg(114.4, 3, { volume: 0.7 }), leg(119.4, 4, { name: 'tp', high: 119.8, volume: 1.5 }), leg(118.6, 2, { volume: 0.8 }),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H4 — Tích luỹ Wyckoff: Spring → JAC → BUEC (mua)',
      caption: 'Pha A: PS, SC volume cao nhất, AR tạo Creek. Pha B volume cạn dần. Pha C: Spring quét đáy, test Spring volume cạn. Pha D: JAC vượt Creek với volume bùng nổ. Hồi về Creek (BUEC) volume rất thấp, nến tăng volume vượt MA → mua.',
      candles: p.candles,
      annotations: [
        { kind: 'divider', at: i('ps'), label: 'Pha A' },
        { kind: 'divider', at: i('st') + 1, label: 'Pha B' },
        { kind: 'divider', at: i('spring'), label: 'Pha C' },
        { kind: 'divider', at: i('test') + 1, label: 'Pha D' },
        { kind: 'divider', at: i('entry') + 1, label: 'Pha E' },
        { kind: 'line', price: 110.6, from: i('ar'), to: i('entry') + 4, label: 'Creek', tone: 'muted', dashed: true },
        { kind: 'line', price: 100.5, from: i('sc'), to: i('spring') - 2, label: 'Đáy SC', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('ps'), price: 111.5, label: 'PS', tone: 'bull', below: true },
        { kind: 'mark', at: i('sc'), price: 100, label: '1. SC', tone: 'bull', below: true },
        { kind: 'mark', at: i('ar'), price: 111, label: 'AR', tone: 'muted' },
        { kind: 'mark', at: i('spring'), price: 99.1, label: '2. Spring', tone: 'bull', below: true },
        { kind: 'mark', at: i('test'), price: 101.5, label: 'Test', tone: 'bull', below: true },
        { kind: 'mark', at: i('jac'), price: 113.3, label: '3. JAC', tone: 'bull' },
        { kind: 'mark', at: i('buec'), price: 110.2, label: '4. BUEC', tone: 'bull', below: true },
        { kind: 'line', price: 109.4, from: i('buec'), to: i('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 120.2, label: 'TP', tone: 'bull' },
        { kind: 'volumeMark', at: i('sc'), label: 'Climax', tone: 'bull' },
        { kind: 'volumeMark', at: i('phaseB'), label: 'Cạn', tone: 'muted' },
        { kind: 'volumeMark', at: i('jac'), label: 'Bùng nổ', tone: 'bull' },
        { kind: 'volumeMark', at: i('buec'), label: 'Thấp', tone: 'muted' },
      ],
    },
  ];
}

export const VOLUME_COMBO_SLIDES: Record<string, ChartSlide[]> = {
  'volume-breakout-retest': volumeBreakoutRetest(),
  'volume-climax-reversal': volumeClimaxReversal(),
  'volume-trend-pullback': volumeTrendPullback(),
  'wyckoff-jac-buec': wyckoffJacBuec(),
};
