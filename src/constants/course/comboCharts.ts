import type { ChartSlide } from '../../types/course';
import { buildPath, leg } from '../../utils/pathCandles';

function sweepChochFvg(): ChartSlide[] {
  const p = buildPath({
    start: 112,
    legs: [
      leg(108, 6), leg(110, 4, { name: 'lh1', high: 110.3 }), leg(103, 7), leg(105.5, 4), leg(100.2, 6, { name: 'eql1', low: 100 }),
      leg(103.6, 5, { name: 'lh3', high: 104 }), leg(100.3, 5, { low: 100 }), leg(101.2, 3), leg(100.4, 2, { name: 'sweep', low: 98.6 }),
      leg(102, 2, { name: 'base', high: 102.4 }), leg(104.8, 1, { name: 'impulse' }), leg(106.5, 1, { low: 104.5, high: 106.8 }),
      leg(107.2, 3), leg(103.6, 5, { name: 'entry', low: 103.4 }), leg(110.5, 10, { name: 'tp', high: 110.6 }), leg(109.5, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M15 — Quét → CHoCH → FVG',
      caption: 'Hai đáy bằng nhau là SSL. Giá quét xuống, phá đỉnh hồi gần nhất (CHoCH) bằng nến mạnh để lại FVG, rồi hồi về FVG để mua.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 100, from: i('eql1'), to: i('sweep'), label: 'SSL (đáy bằng nhau)', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('sweep'), price: 98.6, label: '1. Quét', tone: 'bull', below: true },
        { kind: 'line', price: 104, from: i('lh3'), to: i('impulse'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('impulse'), price: 107, label: '2. CHoCH', tone: 'accent' },
        { kind: 'zone', from: i('impulse'), to: i('entry') + 2, top: 104.5, bottom: 102.4, label: '3. FVG', tone: 'bull' },
        { kind: 'mark', at: i('entry'), price: 103.4, label: '4. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 98.2, from: i('sweep'), to: i('entry') + 6, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 110.3, from: i('lh1'), label: 'BSL (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function htfPoiLtf(): ChartSlide[] {
  const h4 = buildPath({
    start: 100,
    noise: 1.19,
    legs: [
      leg(108, 8), leg(105, 4, { name: 'swingLow', low: 104.6 }), leg(114, 8), leg(110.8, 3), leg(109.8, 1, { name: 'ob', high: 111, low: 109.2 }),
      leg(118, 6, { name: 'bos', high: 118.4 }), leg(114, 5), leg(120.5, 6, { name: 'high', high: 121 }), leg(115, 6), leg(112.5, 4),
      leg(110.6, 4, { name: 'tap', low: 110.2 }), leg(111.8, 3), leg(117, 6), leg(121.5, 6, { high: 121.8 }),
    ],
  });
  const m15 = buildPath({
    start: 113.2,
    noise: 0.2,
    legs: [
      leg(112.4, 5), leg(112.9, 3), leg(111.3, 6), leg(111.9, 3, { name: 'lh', high: 112.05 }), leg(110.6, 5), leg(110.9, 3),
      leg(110.35, 3, { name: 'low', low: 110.2 }), leg(110.7, 2, { high: 110.8 }), leg(111.6, 1, { name: 'impulse' }), leg(112.5, 1, { low: 111.2, high: 112.6 }),
      leg(112.8, 3), leg(111.4, 5, { name: 'entry', low: 111 }), leg(112.6, 6), leg(113.4, 6), leg(114.8, 8, { name: 'tp', high: 115 }),
    ],
  });
  const a = h4.index;
  const b = m15.index;
  return [
    {
      title: '1. H4 — Xu hướng & vùng OB (Discount)',
      caption: 'H4 tăng với các BOS. OB nằm dưới mức 50% của sóng (vùng Discount). Giá quay về chạm OB → chuyển xuống M15 tìm xác nhận, không đặt lệnh chờ mù.',
      candles: h4.candles,
      annotations: [
        { kind: 'zone', from: a('ob'), to: a('tap') + 3, top: 111, bottom: 109.2, label: 'OB H4 (Discount)', tone: 'accent' },
        { kind: 'line', price: 112.8, from: a('high'), to: a('tap') + 3, label: '50% sóng', tone: 'muted', dashed: true },
        { kind: 'mark', at: a('bos'), price: 118.9, label: 'BOS', tone: 'accent' },
        { kind: 'mark', at: a('tap'), price: 110.2, label: 'Giá vào vùng → xuống M15', tone: 'bull', below: true },
        { kind: 'line', price: 121, from: a('high'), label: 'Đỉnh H4 (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
    {
      title: '2. M15 — CHoCH trong vùng H4 → vào FVG',
      caption: 'Trong OB H4, M15 đang giảm. Giá phá đỉnh hồi gần nhất (CHoCH) để lại FVG → mua khi giá hồi về FVG, cắt lỗ dưới đáy M15 nên rất ngắn.',
      candles: m15.candles,
      annotations: [
        { kind: 'zone', from: 0, top: 111, bottom: 109.2, label: 'OB H4', tone: 'accent' },
        { kind: 'line', price: 112.05, from: b('lh'), to: b('impulse'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('impulse'), price: 112.8, label: 'CHoCH M15', tone: 'accent' },
        { kind: 'zone', from: b('impulse'), to: b('entry') + 2, top: 111.2, bottom: 110.8, label: 'FVG M15', tone: 'bull' },
        { kind: 'mark', at: b('entry'), price: 111, label: 'Entry', tone: 'bull', below: true },
        { kind: 'line', price: 110.05, from: b('low'), to: b('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: b('tp'), price: 115, label: '→ đỉnh H4', tone: 'bull' },
      ],
    },
  ];
}

function sweepMssOb(): ChartSlide[] {
  const p = buildPath({
    start: 100,
    legs: [
      leg(106, 8), leg(103.5, 4, { name: 'oldLow', low: 103.3 }), leg(109, 7, { name: 'h1', high: 109.4 }), leg(106.2, 5, { name: 'midLow', low: 106 }),
      leg(109.1, 5, { high: 109.4 }), leg(107.5, 3), leg(108.8, 1, { name: 'ob', high: 110.6 }), leg(105, 2, { name: 'mss', low: 104.8 }),
      leg(104, 2), leg(106, 3), leg(108.2, 4, { name: 'entry', high: 108.4 }), leg(104, 6), leg(105.5, 3), leg(100.5, 8, { low: 100.2 }), leg(101.5, 4),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — Quét → MSS → OB (bán)',
      caption: 'Hai đỉnh bằng nhau (EQH). Nến tăng cuối cùng quét lên rồi đóng cửa quay vào — đó cũng là OB. Giá phá đáy giữa (MSS) rồi hồi về OB để bán.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 109.4, from: i('h1'), to: i('ob'), label: 'EQH (BSL)', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('ob'), price: 110.6, label: '1. Quét', tone: 'bear' },
        { kind: 'line', price: 106, from: i('midLow'), to: i('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('mss'), price: 104.8, label: '2. MSS', tone: 'accent', below: true },
        { kind: 'zone', from: i('ob'), to: i('entry') + 2, top: 108.8, bottom: 107.5, label: '3. OB', tone: 'bear' },
        { kind: 'mark', at: i('entry'), price: 108.4, label: '4. Entry', tone: 'bear' },
        { kind: 'line', price: 111, from: i('ob'), to: i('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 103.3, from: i('oldLow'), label: 'Đáy cũ (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function idmOb(): ChartSlide[] {
  const p = buildPath({
    start: 112,
    legs: [
      leg(109, 6), leg(110.5, 3), leg(107, 6), leg(109, 3, { name: 'lh', high: 109.3 }), leg(104.6, 5), leg(104.2, 1, { name: 'ob', high: 105.2, low: 103.6 }),
      leg(108, 2), leg(110.5, 2, { name: 'mss', high: 110.8 }), leg(109, 3), leg(108.2, 2, { name: 'idm', low: 108 }), leg(111.5, 4, { name: 'h1', high: 111.8 }),
      leg(110, 3), leg(110.9, 2), leg(107.4, 5, { name: 'idmSweep', low: 107.2 }), leg(106, 3), leg(104.9, 3, { name: 'entry', low: 104.4 }),
      leg(107.5, 4), leg(110, 5), leg(112.6, 6, { high: 112.9 }), leg(111.8, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M15 — Inducement (IDM) → OB (mua)',
      caption: 'Sau MSS, đáy hồi đầu tiên là IDM. Người vào sớm ở đó bị quét. Chỉ khi IDM đã bị quét, giá chạm OB tạo ra MSS mới là điểm vào.',
      candles: p.candles,
      annotations: [
        { kind: 'zone', from: i('ob'), to: i('entry') + 3, top: 104.6, bottom: 103.6, label: 'OB', tone: 'bull' },
        { kind: 'line', price: 109.3, from: i('lh'), to: i('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('mss'), price: 111, label: 'MSS', tone: 'accent' },
        { kind: 'line', price: 108, from: i('idm'), to: i('idmSweep'), label: 'IDM', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('idmSweep'), price: 107.2, label: '1. Quét IDM', tone: 'bear', below: true },
        { kind: 'mark', at: i('entry'), price: 104.4, label: '2. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 103.2, from: i('ob'), to: i('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 111.8, from: i('h1'), label: 'Đỉnh (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function continuationOb(): ChartSlide[] {
  const p = buildPath({
    start: 104,
    legs: [
      leg(100.8, 8, { low: 100.5 }), leg(103, 5, { name: 'h0', high: 103.3 }), leg(102, 3), leg(101.6, 1, { name: 'ob1', high: 102.2, low: 101.2 }),
      leg(106, 4, { name: 'bos1', high: 106.3 }), leg(104, 3), leg(102.4, 3, { name: 'e1', low: 102 }), leg(103.8, 1, { high: 104 }), leg(105.8, 1, { name: 'impulse' }),
      leg(107.5, 1, { name: 'bos2', low: 105, high: 107.8 }), leg(106, 3), leg(104.8, 2, { name: 'e2', low: 104.6 }), leg(110.5, 6, { name: 'bos3', high: 110.8 }),
      leg(109, 3), leg(111.5, 5, { name: 'tp', high: 111.7 }), leg(110, 4), leg(112.5, 5),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — Tiếp diễn: mỗi BOS để lại OB/FVG',
      caption: 'Xu hướng tăng rõ. Lệnh 1: hồi về OB của nhịp BOS đầu. Lệnh 2: hồi về FVG của nhịp BOS kế tiếp. Luôn vào thuận dòng lệnh.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 103.3, from: i('h0'), to: i('bos1'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('bos1'), price: 106.6, label: 'BOS', tone: 'accent' },
        { kind: 'zone', from: i('ob1'), to: i('e1') + 1, top: 102.2, bottom: 101.2, label: 'OB', tone: 'bull' },
        { kind: 'mark', at: i('e1'), price: 102, label: 'Entry 1', tone: 'bull', below: true },
        { kind: 'line', price: 106.3, from: i('bos1'), to: i('bos2'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('bos2'), price: 108.1, label: 'BOS', tone: 'accent' },
        { kind: 'zone', from: i('impulse'), to: i('e2') + 1, top: 105, bottom: 104, label: 'FVG', tone: 'bull' },
        { kind: 'mark', at: i('e2'), price: 104.6, label: 'Entry 2', tone: 'bull', below: true },
        { kind: 'mark', at: i('bos3'), price: 111.1, label: 'BOS', tone: 'accent' },
        { kind: 'line', price: 100.9, from: i('ob1'), to: i('e2') + 4, label: 'SL 1', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 112, label: 'Đỉnh kế tiếp', tone: 'bull' },
      ],
    },
  ];
}

function po3Killzone(): ChartSlide[] {
  const h1 = buildPath({
    start: 104,
    noise: 0.59,
    legs: [
      leg(106, 6), leg(103.5, 6, { name: 'pdl', low: 103.3 }), leg(105.5, 6), leg(104.6, 4, { name: 'dayEnd' }),
      leg(105.3, 3), leg(104.5, 2, { low: 104.4 }), leg(105.4, 3, { high: 105.6 }), leg(104.9, 2, { name: 'asiaEnd' }),
      leg(103.9, 2), leg(103.4, 1, { name: 'judas', low: 102.9 }), leg(105, 2), leg(107, 3), leg(106.2, 2), leg(109, 5), leg(108.2, 2),
      leg(111, 6, { name: 'high', high: 111.3 }), leg(110.2, 3),
    ],
  });
  const m5 = buildPath({
    start: 104.9,
    noise: 0.14,
    legs: [
      leg(104.7, 4), leg(105, 3), leg(104.3, 5), leg(104.6, 3, { name: 'lh', high: 104.7 }), leg(103.6, 5), leg(103.9, 2),
      leg(103.45, 2, { name: 'sweep', low: 102.9 }), leg(103.6, 2, { high: 103.75 }), leg(104.3, 1), leg(104.95, 1, { name: 'mss', low: 104, high: 105 }),
      leg(105.1, 2), leg(104.2, 4, { name: 'entry', low: 103.9 }), leg(105.2, 5), leg(106, 6), leg(107, 8),
    ],
  });
  const a = h1.index;
  const b = m5.index;
  return [
    {
      title: '1. H1 — Một ngày theo PO3 (A–M–D)',
      caption: 'Bias tăng. Phiên Á đi ngang quanh giá mở cửa (A). Đầu London giá đạp xuống dưới giá mở cửa, quét đáy Á và PDL (M — Judas). Sau đó chạy thật lên (D).',
      candles: h1.candles,
      annotations: [
        { kind: 'divider', at: a('dayEnd') + 1, label: 'Mở cửa ngày' },
        { kind: 'divider', at: a('asiaEnd') + 1, label: 'Kill Zone London' },
        { kind: 'line', price: 104.6, from: a('dayEnd') + 1, label: 'Giá mở cửa ngày', tone: 'accent', dashed: true },
        { kind: 'zone', from: a('dayEnd') + 1, to: a('asiaEnd'), top: 105.6, bottom: 104.4, label: 'A – Tích luỹ', tone: 'muted' },
        { kind: 'line', price: 103.3, from: a('pdl'), to: a('judas'), label: 'PDL', tone: 'muted', dashed: true },
        { kind: 'mark', at: a('judas'), price: 102.9, label: 'M – Thao túng (Judas)', tone: 'accent', below: true },
        { kind: 'mark', at: a('high'), price: 111.3, label: 'D – Phân phối', tone: 'bull' },
      ],
    },
    {
      title: '2. M5 — Vào lệnh trong Kill Zone London',
      caption: 'Giá xuống dưới giá mở cửa ngày và quét đáy phiên Á. MSS tăng để lại FVG nằm dưới giá mở cửa → mua, cắt lỗ dưới đáy cú lừa.',
      candles: m5.candles,
      annotations: [
        { kind: 'line', price: 104.6, from: 0, label: 'Giá mở cửa ngày', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('sweep'), price: 102.9, label: 'Quét (Judas)', tone: 'bull', below: true },
        { kind: 'line', price: 104.7, from: b('lh'), to: b('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('mss'), price: 105.2, label: 'MSS', tone: 'accent' },
        { kind: 'zone', from: b('mss'), to: b('entry') + 2, top: 104, bottom: 103.75, label: 'FVG', tone: 'bull' },
        { kind: 'mark', at: b('entry'), price: 103.9, label: 'Entry', tone: 'bull', below: true },
        { kind: 'line', price: 102.75, from: b('sweep'), to: b('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 105.6, from: b('entry'), label: 'Đỉnh phiên Á (TP1)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function unicorn(): ChartSlide[] {
  const p = buildPath({
    start: 112,
    legs: [
      leg(109, 6), leg(110.5, 3, { name: 'h0', high: 110.7 }), leg(104, 6), leg(102.2, 4, { name: 'l1', low: 102 }), leg(104.4, 3),
      leg(104.9, 1, { name: 'bb', low: 104.3, high: 105.2 }), leg(102.5, 3), leg(101.3, 2, { name: 'sweep', low: 100.8 }), leg(103.6, 2, { high: 103.9 }),
      leg(105.4, 1, { name: 'impulse' }), leg(106.6, 1, { low: 105, high: 106.8 }), leg(107, 2), leg(104.9, 4, { name: 'entry', low: 104.6 }),
      leg(107, 5), leg(109.5, 7), leg(111, 6, { high: 111.2 }), leg(110, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M15 — Unicorn: Breaker ∩ FVG',
      caption: 'Nến tăng cuối cùng trước cú quét đáy là Breaker. Cú bật mạnh phá qua nó để lại FVG chồng lên Breaker → phần chồng nhau là vùng vào lệnh.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 102, from: i('l1'), to: i('sweep'), label: 'SSL', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('sweep'), price: 100.8, label: '1. Quét', tone: 'bull', below: true },
        { kind: 'zone', from: i('bb'), to: i('entry') + 3, top: 105.2, bottom: 104.3, label: 'Breaker', tone: 'accent' },
        { kind: 'zone', from: i('impulse'), to: i('entry') + 3, top: 105, bottom: 103.9, label: 'FVG', tone: 'bull' },
        { kind: 'mark', at: i('entry'), price: 104.6, label: '2. Entry (chồng nhau)', tone: 'bull', below: true },
        { kind: 'line', price: 103.6, from: i('entry'), to: i('entry') + 8, label: 'SL (dưới Breaker)', tone: 'bear', dashed: true },
        { kind: 'line', price: 110.7, from: i('h0'), label: 'Đỉnh cũ (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function oteOb(): ChartSlide[] {
  const p = buildPath({
    start: 104,
    legs: [
      leg(106, 5, { name: 'prevHigh', high: 106.2 }), leg(100, 6), leg(97.8, 3, { name: 'swingLow', low: 97.5 }), leg(101.5, 4),
      leg(101.1, 1, { name: 'ob', high: 101.8, low: 100.6 }), leg(106.6, 4, { name: 'bos', high: 106.8 }), leg(105.5, 2),
      leg(109.7, 5, { name: 'swingHigh', high: 110 }), leg(106, 4), leg(107, 2), leg(101.6, 6, { name: 'entry', low: 101.2 }),
      leg(105, 4), leg(108, 4), leg(112, 7, { name: 'tp', high: 112.3 }), leg(111, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — OTE 62–79% + OB',
      caption: 'Kéo Fibo từ đáy 97.5 lên đỉnh 110. OB của nhịp tăng nằm gọn trong vùng OTE 62–79% → đặt lệnh mua ở OB, cắt lỗ dưới đáy sóng.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 110, from: i('swingHigh'), label: 'Fibo 0% (đỉnh)', tone: 'muted', dashed: true },
        { kind: 'zone', from: i('swingHigh'), to: i('entry') + 4, top: 102.25, bottom: 100.1, label: 'OTE 62–79%', tone: 'accent' },
        { kind: 'zone', from: i('ob'), to: i('entry') + 2, top: 101.5, bottom: 100.6, label: 'OB', tone: 'bull' },
        { kind: 'line', price: 106.2, from: i('prevHigh'), to: i('bos'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('bos'), price: 107.1, label: 'BOS', tone: 'accent' },
        { kind: 'mark', at: i('entry'), price: 101.2, label: 'Entry', tone: 'bull', below: true },
        { kind: 'line', price: 97.5, from: i('swingLow'), label: 'Fibo 100% — SL dưới đáy sóng', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 112.3, label: 'Vượt đỉnh', tone: 'bull' },
      ],
    },
  ];
}

function silverBullet(): ChartSlide[] {
  const p = buildPath({
    start: 104,
    noise: 0.51,
    legs: [
      leg(103.6, 4, { name: 'ssl', low: 103.4 }), leg(106.5, 6), leg(105.6, 4), leg(107, 5, { name: 'h1', high: 107.3 }), leg(106.2, 4, { name: 'ml', low: 106 }),
      leg(106.9, 4, { high: 107.25 }), leg(106.6, 2, { name: 'preEnd' }),
      leg(107, 1, { name: 'sweep', high: 107.8 }), leg(106.7, 1, { low: 106.5 }), leg(105.9, 1), leg(105.2, 1, { name: 'disp', high: 106, low: 105 }),
      leg(105.6, 2), leg(106.3, 2, { name: 'entry', high: 106.4 }), leg(105.5, 4, { name: 'windowEnd' }),
      leg(104.2, 6), leg(104.8, 3), leg(103.1, 6, { low: 103 }), leg(103.8, 4),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M5 — Silver Bullet 10:00–11:00 New York',
      caption: 'Chỉ tìm setup trong 1 giờ: giá quét đỉnh bằng nhau, MSS giảm để lại FVG, vào lệnh ở FVG ngay trong khung giờ, mục tiêu SSL phía dưới.',
      candles: p.candles,
      annotations: [
        { kind: 'divider', at: i('preEnd') + 1, label: '10:00 NY' },
        { kind: 'divider', at: i('windowEnd') + 1, label: '11:00' },
        { kind: 'line', price: 107.3, from: i('h1'), to: i('sweep'), label: 'BSL', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('sweep'), price: 107.8, label: '1. Quét', tone: 'bear' },
        { kind: 'line', price: 106, from: i('ml'), to: i('disp'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('disp'), price: 105, label: '2. MSS', tone: 'accent', below: true },
        { kind: 'zone', from: i('disp'), to: i('entry') + 2, top: 106.5, bottom: 106, label: '3. FVG', tone: 'bear' },
        { kind: 'mark', at: i('entry'), price: 106.4, label: '4. Entry', tone: 'bear' },
        { kind: 'line', price: 108.5, from: i('sweep'), to: i('windowEnd') + 6, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 103.4, from: i('ssl'), label: 'SSL (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function springChoch(): ChartSlide[] {
  const p = buildPath({
    start: 116,
    noise: 1.02,
    legs: [
      leg(110, 8), leg(111.5, 3), leg(104.5, 6, { name: 'sc', low: 104 }), leg(109.5, 5, { name: 'ar', high: 110 }), leg(105.5, 6),
      leg(104.6, 2, { name: 'st', low: 104.3 }), leg(108, 6), leg(109.3, 3, { high: 109.7 }), leg(106.5, 5), leg(107.2, 3),
      leg(106.8, 3, { name: 'lh', high: 107 }), leg(104.8, 3), leg(104.5, 1, { name: 'spring', low: 102.9 }), leg(105.6, 2),
      leg(107.6, 2, { name: 'choch', high: 107.8 }), leg(106.3, 3, { name: 'entry', low: 106.1 }), leg(108.5, 4), leg(110.8, 4, { name: 'sos', high: 111 }),
      leg(109.8, 3), leg(113, 6),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — Wyckoff Spring + CHoCH',
      caption: 'Sau đợt giảm: SC → AR → ST tạo vùng tích luỹ. Spring thủng đáy vùng rồi đóng cửa quay lại, CHoCH xác nhận → mua, mục tiêu đỉnh vùng rồi SOS.',
      candles: p.candles,
      annotations: [
        { kind: 'zone', from: i('sc'), to: i('sos'), top: 110, bottom: 104, label: '', tone: 'muted' },
        { kind: 'mark', at: i('st') + 8, price: 110.4, label: 'Vùng tích luỹ', tone: 'muted' },
        { kind: 'mark', at: i('sc'), price: 104, label: 'SC', tone: 'accent', below: true },
        { kind: 'mark', at: i('ar'), price: 110.3, label: 'AR', tone: 'accent' },
        { kind: 'mark', at: i('st'), price: 104.3, label: 'ST', tone: 'accent', below: true },
        { kind: 'mark', at: i('spring'), price: 102.9, label: '1. Spring', tone: 'bull', below: true },
        { kind: 'line', price: 107, from: i('lh'), to: i('choch'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('choch'), price: 108.1, label: '2. CHoCH', tone: 'accent' },
        { kind: 'mark', at: i('entry'), price: 106.1, label: '3. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 102.6, from: i('spring'), to: i('sos'), label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('sos'), price: 111.3, label: 'SOS', tone: 'bull' },
      ],
    },
  ];
}

function breakoutRetest(): ChartSlide[] {
  const p = buildPath({
    start: 100,
    legs: [
      leg(104, 6), leg(101.5, 4), leg(105.2, 6, { name: 'r1', high: 105.5 }), leg(102.5, 5), leg(105.1, 5, { name: 'r2', high: 105.5 }),
      leg(103, 4), leg(104.6, 3), leg(107.5, 2, { name: 'breakout' }), leg(108.5, 3, { high: 108.8 }), leg(106.5, 4),
      leg(106.8, 1, { name: 'pin', low: 105.4 }), leg(107.4, 1), leg(110, 6), leg(112, 6, { name: 'tp', high: 112.2 }), leg(111, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — Phá vỡ → Retest → Pin bar',
      caption: 'Kháng cự chạm 2 lần. Nến thân dài đóng cửa phá lên, giá quay lại chạm kháng cự cũ (nay là hỗ trợ) và tạo pin bar → mua khi vượt đỉnh pin bar.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 105.5, from: i('r1'), to: i('pin') + 3, label: 'Kháng cự → hỗ trợ', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('r1'), price: 105.8, label: 'Chạm 1', tone: 'muted' },
        { kind: 'mark', at: i('r2'), price: 105.8, label: 'Chạm 2', tone: 'muted' },
        { kind: 'mark', at: i('breakout'), price: 108.2, label: 'Phá vỡ', tone: 'accent' },
        { kind: 'mark', at: i('pin'), price: 105.4, label: 'Pin bar → Entry', tone: 'bull', below: true },
        { kind: 'line', price: 105.1, from: i('pin'), label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 112.2, label: 'Kháng cự tiếp theo', tone: 'bull' },
      ],
    },
  ];
}

function crt(): ChartSlide[] {
  const h4 = buildPath({
    start: 103,
    noise: 0.9,
    legs: [
      leg(106, 6), leg(104, 4), leg(107, 6), leg(105, 4), leg(107.5, 5), leg(106, 4), leg(107.5, 4),
      leg(110, 1, { name: 'crt', high: 110.6, low: 107 }), leg(109.6, 1, { name: 'sweep', high: 111.6, low: 109 }), leg(108.7, 1),
      leg(107.3, 1, { name: 'deliver', low: 106.8 }), leg(107.8, 3), leg(106, 5), leg(106.8, 3), leg(105.5, 4),
    ],
  });
  const m15 = buildPath({
    start: 107.5,
    noise: 0.2,
    legs: [
      leg(108.5, 5), leg(108, 3), leg(109.5, 5), leg(110, 3, { name: 'crtEnd', high: 110.6 }),
      leg(110.3, 3), leg(110.9, 3), leg(110.5, 2, { name: 'ml', low: 110.3 }), leg(111.2, 2, { name: 'sweepTop', high: 111.6 }), leg(110.9, 1, { low: 110.7 }),
      leg(110.2, 1), leg(109.7, 1, { name: 'mss', high: 110.4, low: 109.5 }), leg(110, 1), leg(110.5, 1, { name: 'entry', high: 110.55 }), leg(109.6, 3, { name: 'sweepEnd' }),
      leg(109, 5), leg(109.4, 3), leg(108.2, 6), leg(107.3, 5, { low: 107 }), leg(107.8, 3),
    ],
  });
  const a = h4.index;
  const b = m15.index;
  return [
    {
      title: '1. H4 — Biên độ nến CRT & cú quét',
      caption: 'Nến CRT có đỉnh 110.6, đáy 107. Nến H4 kế tiếp vượt đỉnh lên 111.6 rồi đóng cửa quay vào trong biên → giá về 50% rồi về đáy CRT.',
      candles: h4.candles,
      annotations: [
        { kind: 'zone', from: a('crt'), to: a('crt'), top: 110.6, bottom: 107, label: 'Nến CRT', tone: 'accent' },
        { kind: 'line', price: 110.6, from: a('crt'), label: 'CRT High', tone: 'muted', dashed: true },
        { kind: 'line', price: 108.8, from: a('crt'), label: '50% (TP1)', tone: 'accent', dashed: true },
        { kind: 'line', price: 107, from: a('crt'), label: 'CRT Low (TP2)', tone: 'bull', dashed: true },
        { kind: 'mark', at: a('sweep'), price: 111.6, label: 'Quét → đóng vào trong', tone: 'bear' },
      ],
    },
    {
      title: '2. M15 — Bên trong nến quét: MSS + FVG',
      caption: 'Không cần chờ nến H4 đóng cửa: trong nến quét, M15 phá đáy gần nhất (MSS) để lại FVG → bán ở FVG, cắt lỗ trên râu quét.',
      candles: m15.candles,
      annotations: [
        { kind: 'divider', at: b('crtEnd') + 1, label: 'Nến H4 quét' },
        { kind: 'divider', at: b('sweepEnd') + 1, label: 'Nến H4 phân phối' },
        { kind: 'line', price: 110.6, from: 0, label: 'CRT High', tone: 'muted', dashed: true },
        { kind: 'line', price: 108.8, from: 0, label: '50% (TP1)', tone: 'accent', dashed: true },
        { kind: 'line', price: 107, from: 0, label: 'CRT Low (TP2)', tone: 'bull', dashed: true },
        { kind: 'mark', at: b('sweepTop'), price: 111.6, label: 'Quét', tone: 'bear' },
        { kind: 'line', price: 110.3, from: b('ml'), to: b('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('mss'), price: 109.5, label: 'MSS', tone: 'accent', below: true },
        { kind: 'zone', from: b('mss'), to: b('entry') + 2, top: 110.7, bottom: 110.4, label: 'FVG', tone: 'bear' },
        { kind: 'mark', at: b('entry'), price: 110.55, label: 'Entry', tone: 'bear' },
        { kind: 'line', price: 111.85, from: b('sweepTop'), to: b('sweepEnd') + 6, label: 'SL', tone: 'bear', dashed: true },
      ],
    },
  ];
}

function cisd(): ChartSlide[] {
  const p = buildPath({
    start: 109,
    noise: 0.42,
    legs: [
      leg(111, 4), leg(108, 6), leg(109, 3, { name: 'lh', high: 109.2 }), leg(106.5, 6), leg(107.3, 3), leg(105.8, 4, { name: 'oldLow', low: 105.6 }),
      leg(107.2, 4, { name: 'seriesOpen', high: 107.9 }), leg(106.6, 1, { name: 'seriesStart' }), leg(106, 1), leg(105.3, 1, { name: 'sweep', low: 104.9, high: 106.15 }),
      leg(107.4, 1, { name: 'cisd', high: 107.6 }), leg(107.9, 1, { low: 106.7 }), leg(107, 2, { name: 'entry', low: 106.9 }),
      leg(108.5, 4), leg(109.5, 5), leg(110.5, 6, { high: 110.7 }), leg(109.8, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M5 — Quét → CISD (mua)',
      caption: '3 nến giảm liên tiếp quét đáy cũ. Nến tăng đóng cửa vượt giá mở của nến giảm đầu tiên = CISD — sớm hơn MSS (đỉnh 107.9 chưa bị phá).',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 105.6, from: i('oldLow'), to: i('sweep'), label: 'SSL', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('sweep'), price: 104.9, label: '1. Quét', tone: 'bull', below: true },
        { kind: 'line', price: 107.2, from: i('seriesOpen'), to: i('entry') + 7, label: 'Giá mở chuỗi giảm', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('cisd'), price: 108.1, label: '2. CISD', tone: 'accent' },
        { kind: 'line', price: 107.9, from: i('seriesOpen'), to: i('entry') + 14, label: 'Mức MSS (chưa cần)', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('entry'), price: 106.9, label: '3. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 104.6, from: i('sweep'), to: i('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 109.2, from: i('lh'), label: 'Đỉnh cũ (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function quasimodo(): ChartSlide[] {
  const p = buildPath({
    start: 100,
    legs: [
      leg(104, 6), leg(102.5, 3), leg(107, 6, { name: 'H', high: 107.3 }), leg(104, 5, { name: 'L', low: 103.8 }), leg(109, 6, { name: 'HH', high: 109.5 }),
      leg(103, 6, { name: 'LL', low: 102.6 }), leg(104.5, 3), leg(106.9, 5, { name: 'entry', high: 107.25 }), leg(105, 4), leg(105.8, 2),
      leg(101, 7, { name: 'tp', low: 100.7 }), leg(101.8, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H1 — Quasimodo (bán)',
      caption: 'H → L → HH (quét đỉnh H) → LL (phá L). Đỉnh vai trái H chính là mức QML: giá hồi về đó → bán, cắt lỗ trên HH.',
      candles: p.candles,
      annotations: [
        { kind: 'line', price: 107.3, from: i('H'), to: i('entry') + 2, label: 'QML (vai trái) → Entry', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('H'), price: 107.6, label: 'H', tone: 'muted' },
        { kind: 'mark', at: i('L'), price: 103.8, label: 'L', tone: 'muted', below: true },
        { kind: 'line', price: 103.8, from: i('L'), to: i('LL'), label: '', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('HH'), price: 109.8, label: 'HH – quét', tone: 'bear' },
        { kind: 'mark', at: i('LL'), price: 102.6, label: 'LL – phá L', tone: 'accent', below: true },
        { kind: 'line', price: 109.8, from: i('HH'), to: i('tp'), label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 102.6, from: i('LL'), label: 'LL (TP1)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function utadLpsy(): ChartSlide[] {
  const p = buildPath({
    start: 96,
    noise: 1.02,
    legs: [
      leg(100, 6), leg(98.5, 3), leg(104, 6), leg(103, 2), leg(108.5, 5, { name: 'bc', high: 109 }), leg(103.5, 5, { name: 'ar', low: 103 }),
      leg(108.2, 6, { name: 'st', high: 108.7 }), leg(104.5, 5), leg(106.5, 3), leg(103.8, 4, { low: 103.3 }), leg(107, 5), leg(108.3, 3),
      leg(108.6, 1, { name: 'utad', high: 110.3 }), leg(106, 4), leg(102.2, 4, { name: 'sow', low: 101.8 }), leg(104.8, 4, { name: 'lpsy', high: 105.1 }),
      leg(103.5, 2), leg(98, 8, { low: 96.8 }), leg(99, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'H4 — Wyckoff UTAD + LPSY (bán)',
      caption: 'BC → AR → ST tạo vùng phân phối. UTAD vượt đỉnh vùng rồi rơi lại, SOW phá đáy vùng, LPSY hồi yếu không lấy lại được vùng → bán.',
      candles: p.candles,
      annotations: [
        { kind: 'zone', from: i('bc'), to: i('utad') + 1, top: 109, bottom: 103, label: '', tone: 'muted' },
        { kind: 'mark', at: i('st') + 7, price: 109.5, label: 'Vùng phân phối', tone: 'muted' },
        { kind: 'mark', at: i('bc'), price: 109.3, label: 'BC', tone: 'accent' },
        { kind: 'mark', at: i('ar'), price: 103, label: 'AR', tone: 'accent', below: true },
        { kind: 'mark', at: i('st'), price: 109, label: 'ST', tone: 'accent' },
        { kind: 'mark', at: i('utad'), price: 110.3, label: 'UTAD', tone: 'bear' },
        { kind: 'mark', at: i('sow'), price: 101.8, label: 'SOW', tone: 'accent', below: true },
        { kind: 'mark', at: i('lpsy'), price: 105.4, label: 'LPSY → Entry', tone: 'bear' },
        { kind: 'line', price: 105.7, from: i('lpsy') + 2, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 97, from: i('sow'), label: 'Mục tiêu (= chiều cao vùng)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function sweepIfvg(): ChartSlide[] {
  const p = buildPath({
    start: 112,
    noise: 0.51,
    legs: [
      leg(110, 5), leg(108, 5), leg(109, 3, { name: 'h0', high: 109.3 }), leg(107.9, 1, { name: 'fvg1', low: 107.6 }), leg(106.3, 1),
      leg(106, 1, { high: 106.8 }), leg(105.5, 3), leg(106.2, 3), leg(104.9, 4, { name: 'oldLow', low: 104.6 }), leg(105.8, 3), leg(105.2, 2),
      leg(104.8, 1, { name: 'sweep', low: 104 }), leg(106, 1), leg(108, 1, { name: 'inversion', high: 108.2 }), leg(108.3, 2),
      leg(107.4, 3, { name: 'entry', low: 107.2 }), leg(109, 4), leg(110.5, 6, { high: 110.7 }), leg(110, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M5 — Quét → IFVG (mua)',
      caption: 'FVG giảm hình thành khi giá đi xuống. Sau cú quét đáy, nến tăng đóng cửa vượt hẳn FVG → FVG đổi vai thành hỗ trợ (IFVG). Mua khi giá retest.',
      candles: p.candles,
      annotations: [
        { kind: 'zone', from: i('fvg1'), to: i('entry') + 3, top: 107.6, bottom: 106.8, label: 'FVG giảm → IFVG', tone: 'accent' },
        { kind: 'line', price: 104.6, from: i('oldLow'), to: i('sweep'), label: 'SSL', tone: 'muted', dashed: true },
        { kind: 'mark', at: i('sweep'), price: 104, label: '1. Quét', tone: 'bull', below: true },
        { kind: 'mark', at: i('inversion'), price: 108.5, label: '2. Đóng cửa vượt FVG', tone: 'accent' },
        { kind: 'mark', at: i('entry'), price: 107.2, label: '3. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 103.7, from: i('sweep'), to: i('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 109.3, from: i('h0'), label: 'Đỉnh cũ (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function asianJudas(): ChartSlide[] {
  const p = buildPath({
    start: 103,
    noise: 0.34,
    legs: [
      leg(107, 5, { name: 'pdh', high: 107.4 }), leg(104.8, 5, { name: 'nyEnd' }),
      leg(105.4, 6, { band: [104.6, 105.7], high: 105.9 }), leg(104.6, 6, { band: [104.5, 105.5], low: 104.3 }), leg(105.3, 6, { band: [104.6, 105.7] }),
      leg(104.9, 6, { name: 'asiaEnd', band: [104.6, 105.6] }),
      leg(104.5, 2, { name: 'lh', high: 105 }), leg(104, 2, { name: 'judas', low: 103.4 }), leg(104.4, 2, { high: 104.55 }), leg(105, 1),
      leg(105.7, 1, { name: 'mss', low: 104.8, high: 105.8 }), leg(105.9, 2), leg(105, 3, { name: 'entry', low: 104.7 }), leg(106.2, 4), leg(105.8, 2),
      leg(107.3, 6, { high: 107.5 }), leg(106.8, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M15 — Biên phiên Á → Judas Swing London',
      caption: 'Phiên Á đi ngang 104.3–105.9. Đầu London giá quét đáy Á (Judas) rồi MSS tăng → mua ở FVG, TP1 đỉnh Á, TP2 đỉnh ngày hôm trước.',
      candles: p.candles,
      annotations: [
        { kind: 'divider', at: i('nyEnd') + 1, label: 'Phiên Á' },
        { kind: 'divider', at: i('asiaEnd') + 1, label: 'Kill Zone London' },
        { kind: 'zone', from: i('nyEnd') + 1, to: i('asiaEnd'), top: 105.9, bottom: 104.3, label: 'Biên phiên Á', tone: 'muted' },
        { kind: 'mark', at: i('judas'), price: 103.4, label: 'Judas (quét đáy Á)', tone: 'bull', below: true },
        { kind: 'line', price: 105, from: i('lh'), to: i('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: i('mss'), price: 106.1, label: 'MSS', tone: 'accent' },
        { kind: 'zone', from: i('mss'), to: i('entry') + 2, top: 104.8, bottom: 104.55, label: 'FVG', tone: 'bull' },
        { kind: 'mark', at: i('entry'), price: 104.7, label: 'Entry', tone: 'bull', below: true },
        { kind: 'line', price: 103.1, from: i('judas'), to: i('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 105.9, from: i('asiaEnd'), label: 'Đỉnh Á (TP1)', tone: 'bull', dashed: true },
        { kind: 'line', price: 107.4, from: i('pdh'), label: 'PDH (TP2)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function pdhPdlSweep(): ChartSlide[] {
  const h1 = buildPath({
    start: 104,
    noise: 0.68,
    legs: [
      leg(106, 5), leg(105, 3), leg(107.8, 5, { name: 'pdh', high: 108 }), leg(104.5, 6, { name: 'pdl', low: 104.2 }), leg(105.6, 5, { name: 'dayEnd' }),
      leg(106.2, 4), leg(105.5, 2), leg(107.4, 4), leg(107.6, 1, { name: 'sweep', high: 108.7 }), leg(106.5, 2), leg(107.1, 2), leg(105.8, 4), leg(106.2, 2),
      leg(104.6, 5, { low: 104.1 }),
    ],
  });
  const m5 = buildPath({
    start: 107.3,
    noise: 0.1,
    legs: [
      leg(107.6, 5), leg(107.4, 3), leg(107.85, 4), leg(107.7, 2, { name: 'ml', low: 107.55 }), leg(108.4, 3), leg(108.3, 1, { name: 'sweep', high: 108.7 }),
      leg(108.1, 1, { low: 108 }), leg(107.7, 1), leg(107.3, 1, { name: 'mss', high: 107.75, low: 107.2 }), leg(107.5, 2), leg(107.85, 2, { name: 'entry', high: 107.9 }),
      leg(107.2, 4), leg(107.4, 2), leg(106.6, 5), leg(106.1, 5, { low: 106.05 }), leg(106.4, 3), leg(105.8, 6), leg(106.2, 3),
    ],
  });
  const a = h1.index;
  const b = m5.index;
  return [
    {
      title: '1. H1 — PDH / PDL của ngày hôm trước',
      caption: 'Đầu ngày kẻ PDH 108 và PDL 104.2. Phiên London giá vượt PDH rồi không giữ được → chuyển xuống M5 chờ MSS. Mục tiêu: giữa biên hôm qua, rồi PDL.',
      candles: h1.candles,
      annotations: [
        { kind: 'divider', at: a('dayEnd') + 1, label: 'Ngày mới' },
        { kind: 'line', price: 108, from: a('pdh'), label: 'PDH', tone: 'muted', dashed: true },
        { kind: 'line', price: 106.1, from: a('dayEnd'), label: 'Giữa ngày hôm qua (TP1)', tone: 'accent', dashed: true },
        { kind: 'line', price: 104.2, from: a('pdl'), label: 'PDL (TP2)', tone: 'bull', dashed: true },
        { kind: 'mark', at: a('sweep'), price: 108.7, label: 'Quét PDH → xuống M5', tone: 'bear' },
      ],
    },
    {
      title: '2. M5 — MSS sau khi quét PDH',
      caption: 'Giá chọc qua PDH rồi rơi lại, phá đáy gần nhất (MSS) để lại FVG → bán ở FVG, cắt lỗ trên đỉnh cú quét.',
      candles: m5.candles,
      annotations: [
        { kind: 'line', price: 108, from: 0, label: 'PDH', tone: 'muted', dashed: true },
        { kind: 'mark', at: b('sweep'), price: 108.7, label: '1. Quét PDH', tone: 'bear' },
        { kind: 'line', price: 107.55, from: b('ml'), to: b('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('mss'), price: 107.2, label: '2. MSS', tone: 'accent', below: true },
        { kind: 'zone', from: b('mss'), to: b('entry') + 2, top: 108, bottom: 107.75, label: '3. FVG', tone: 'bear' },
        { kind: 'mark', at: b('entry'), price: 107.95, label: '4. Entry', tone: 'bear' },
        { kind: 'line', price: 108.85, from: b('sweep'), to: b('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 106.1, from: b('entry'), label: 'TP1 (giữa ngày hôm qua)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function orbNy(): ChartSlide[] {
  const p = buildPath({
    start: 104,
    noise: 0.42,
    legs: [
      leg(104.8, 6), leg(104.2, 6), leg(104.6, 6, { name: 'preMarket' }),
      leg(105.6, 2, { high: 106 }), leg(104.3, 2, { low: 104 }), leg(105.2, 2, { name: 'rangeEnd' }),
      leg(105.6, 3), leg(105.3, 2), leg(106.6, 1, { name: 'breakout', high: 106.8 }), leg(107, 2), leg(106.2, 3, { name: 'retest', low: 106.05 }),
      leg(107.3, 4), leg(108, 4, { high: 108.1 }), leg(107.5, 3), leg(109.5, 6, { high: 110.1 }), leg(109.2, 3),
    ],
  });
  const i = p.index;
  return [
    {
      title: 'M5 — Opening Range Breakout (New York)',
      caption: 'Biên 30 phút đầu sau khi NYSE mở cửa: 104–106. Nến M5 đóng cửa phá lên, giá retest mép trên → mua. TP1 = 1 lần chiều cao biên, TP2 = 2 lần.',
      candles: p.candles,
      annotations: [
        { kind: 'divider', at: i('preMarket') + 1, label: 'NYSE mở cửa' },
        { kind: 'divider', at: i('rangeEnd') + 1, label: 'Hết 30 phút' },
        { kind: 'zone', from: i('preMarket') + 1, to: i('rangeEnd'), top: 106, bottom: 104, label: 'Opening range', tone: 'muted' },
        { kind: 'mark', at: i('breakout'), price: 107.1, label: 'Đóng cửa phá', tone: 'accent' },
        { kind: 'mark', at: i('retest'), price: 106.05, label: 'Retest → Entry', tone: 'bull', below: true },
        { kind: 'line', price: 105, from: i('breakout'), label: 'SL (giữa biên)', tone: 'bear', dashed: true },
        { kind: 'line', price: 108, from: i('breakout'), label: 'TP1 = 1× biên', tone: 'bull', dashed: true },
        { kind: 'line', price: 110, from: i('breakout'), label: 'TP2 = 2× biên', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function smtSweep(): ChartSlide[] {
  const shared = { start: 109, noise: 0.51 };
  const pairA = buildPath({
    ...shared,
    legs: [
      leg(111, 4), leg(107, 6), leg(108.5, 3), leg(105.5, 5, { name: 'low1', low: 105.2 }), leg(107.5, 5, { name: 'lh', high: 107.8 }), leg(106.3, 3),
      leg(106.9, 2), leg(105, 3, { name: 'low2', low: 104.6 }), leg(106.6, 3), leg(108.3, 3, { name: 'mss', high: 108.5 }), leg(107.3, 3),
      leg(109, 4), leg(110.8, 6, { high: 111 }), leg(110.2, 3),
    ],
  });
  const pairB = buildPath({
    ...shared,
    seed: 11,
    legs: [
      leg(111, 4), leg(107, 6), leg(108.5, 3), leg(105.5, 5, { name: 'low1', low: 105.2 }), leg(107.5, 5, { name: 'lh', high: 107.8 }), leg(106.3, 3),
      leg(106.9, 2), leg(105.9, 3, { name: 'low2', low: 105.6 }), leg(107, 3), leg(108.3, 3, { name: 'mss', high: 108.5 }), leg(107.4, 3, { name: 'entry', low: 107.2 }),
      leg(109, 4), leg(110.8, 6, { high: 111 }), leg(110.2, 3),
    ],
  });
  const a = pairA.index;
  const b = pairB.index;
  return [
    {
      title: '1. Cặp A (EURUSD M15) — quét đáy',
      caption: 'Cặp A thủng đáy cũ tạo đáy thấp hơn — nhìn riêng thì giống xu hướng giảm tiếp diễn.',
      candles: pairA.candles,
      annotations: [
        { kind: 'line', price: 105.2, from: a('low1'), to: a('low2') + 2, label: '', tone: 'muted', dashed: true },
        { kind: 'segment', from: a('low1'), fromPrice: 105.2, to: a('low2'), toPrice: 104.6, label: '', tone: 'bear' },
        { kind: 'mark', at: a('low1'), price: 105.2, label: 'Đáy 1', tone: 'muted', below: true },
        { kind: 'mark', at: a('low2'), price: 104.6, label: 'Đáy thấp hơn (quét SSL)', tone: 'bear', below: true },
        { kind: 'mark', at: a('mss'), price: 108.8, label: 'MSS', tone: 'accent' },
      ],
    },
    {
      title: '2. Cặp B (GBPUSD M15) — không quét → SMT',
      caption: 'Cùng lúc, cặp B giữ đáy cao hơn: lực bán không đồng thuận → cú quét ở cặp A là bẫy. Vào lệnh trên cặp B (cặp mạnh hơn) sau MSS.',
      candles: pairB.candles,
      annotations: [
        { kind: 'line', price: 105.2, from: b('low1'), to: b('low2') + 2, label: '', tone: 'muted', dashed: true },
        { kind: 'mark', at: b('low1'), price: 105.2, label: 'Đáy 1', tone: 'muted', below: true },
        { kind: 'segment', from: b('low1'), fromPrice: 105.2, to: b('low2'), toPrice: 105.6, label: '', tone: 'accent' },
        { kind: 'mark', at: b('low2'), price: 105.6, label: 'Đáy cao hơn → SMT', tone: 'accent', below: true },
        { kind: 'line', price: 107.8, from: b('lh'), to: b('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('mss'), price: 108.8, label: 'MSS', tone: 'accent' },
        { kind: 'mark', at: b('entry'), price: 107.2, label: 'Entry', tone: 'bull', below: true },
        { kind: 'line', price: 104.9, from: b('low2'), to: b('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'line', price: 111, from: b('mss'), label: 'Mục tiêu (BSL)', tone: 'bull', dashed: true },
      ],
    },
  ];
}

function openingGapFvg(): ChartSlide[] {
  const h1 = buildPath({
    start: 102,
    noise: 0.68,
    legs: [
      leg(104, 5), leg(103, 3), leg(105.5, 6), leg(104.8, 6, { name: 'fridayClose' }), leg(107.6, 2, { open: 107.2 }), leg(108.5, 4, { name: 'h1', high: 108.8 }),
      leg(107, 5), leg(106.3, 3, { name: 'ce', low: 105.95 }), leg(107.8, 2), leg(109.5, 5), leg(111.5, 7, { high: 111.7 }), leg(110.8, 3),
    ],
  });
  const m5 = buildPath({
    start: 107,
    noise: 0.1,
    legs: [
      leg(106.7, 5), leg(107, 3), leg(106.4, 5), leg(106.6, 2, { name: 'lh', high: 106.7 }), leg(106.1, 4), leg(106.05, 1, { name: 'ce', low: 105.95 }),
      leg(106.2, 1, { high: 106.3 }), leg(106.6, 1), leg(107, 1, { name: 'displacement', low: 106.5 }), leg(107.2, 2), leg(106.6, 3, { name: 'entry', low: 106.4 }),
      leg(107.3, 5), leg(107.9, 6), leg(108.7, 6, { high: 108.8 }), leg(108.3, 4), leg(108.9, 4),
    ],
  });
  const a = h1.index;
  const b = m5.index;
  return [
    {
      title: '1. H1 — NWOG (thứ Sáu → thứ Hai)',
      caption: 'Thứ Sáu đóng cửa 104.8, thứ Hai mở 107.2 → khoảng trống NWOG, mức 50% (CE) là 106. Giá quay về chạm CE → chuyển xuống M5.',
      candles: h1.candles,
      annotations: [
        { kind: 'divider', at: a('fridayClose') + 1, label: 'Mở cửa tuần' },
        { kind: 'zone', from: a('fridayClose'), to: a('ce') + 6, top: 107.2, bottom: 104.8, label: 'NWOG', tone: 'accent' },
        { kind: 'line', price: 106, from: a('fridayClose'), to: a('ce') + 6, label: 'CE 50%', tone: 'muted', dashed: true },
        { kind: 'mark', at: a('ce'), price: 105.95, label: 'Chạm CE → xuống M5', tone: 'bull', below: true },
        { kind: 'line', price: 108.8, from: a('h1'), label: 'Đỉnh tuần (mục tiêu)', tone: 'bull', dashed: true },
      ],
    },
    {
      title: '2. M5 — Phản ứng tại CE → FVG',
      caption: 'Giá chạm CE rồi bật mạnh (displacement), phá đỉnh hồi gần nhất và để lại FVG → mua khi giá hồi về FVG.',
      candles: m5.candles,
      annotations: [
        { kind: 'line', price: 106, from: 0, label: 'CE của NWOG', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('ce'), price: 105.95, label: '1. Chạm CE', tone: 'bull', below: true },
        { kind: 'line', price: 106.7, from: b('lh'), to: b('displacement'), label: '', tone: 'accent', dashed: true },
        { kind: 'zone', from: b('displacement'), to: b('entry') + 2, top: 106.5, bottom: 106.3, label: '2. FVG', tone: 'bull' },
        { kind: 'mark', at: b('entry'), price: 106.4, label: '3. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 105.85, from: b('ce'), to: b('entry') + 8, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: b('entry') + 20, price: 108.9, label: 'Mục tiêu: đỉnh tuần', tone: 'bull' },
      ],
    },
  ];
}

function mmxm(): ChartSlide[] {
  const h1 = buildPath({
    start: 118,
    noise: 0.85,
    legs: [
      leg(119, 5, { band: [117.5, 119.4], high: 119.6 }), leg(118, 5, { name: 'origin', band: [117.3, 119.3], low: 117.2 }),
      leg(114, 5), leg(115.5, 3, { name: 's1', high: 115.8 }), leg(111, 5), leg(112.4, 3, { name: 's2', high: 112.6 }), leg(111.8, 2), leg(108, 5),
      leg(109.2, 3, { name: 's3', high: 109.4 }), leg(104.5, 5), leg(105.6, 2, { high: 105.8 }), leg(103.6, 2, { name: 'smr', low: 102.6 }), leg(106.3, 3),
      leg(105, 2, { name: 'entry', low: 104.8 }), leg(109.5, 5), leg(108.6, 2), leg(112.8, 5), leg(111.9, 2), leg(116, 5), leg(115.2, 2),
      leg(118.6, 5, { name: 'tp', high: 118.8 }), leg(118, 3),
    ],
  });
  const m5 = buildPath({
    start: 106,
    noise: 0.17,
    legs: [
      leg(105.2, 5), leg(105.7, 3), leg(104.4, 5), leg(104.9, 3, { name: 'lh', high: 105 }), leg(103.8, 4), leg(103.5, 2, { name: 'smr', low: 102.6 }),
      leg(103.9, 1, { high: 104 }), leg(104.6, 1), leg(105.3, 1, { name: 'mss', low: 104.3 }), leg(105.5, 2), leg(104.5, 3, { name: 'entry', low: 104.2 }),
      leg(105.5, 4), leg(106.4, 5), leg(107.2, 6), leg(106.8, 3), leg(107.8, 5),
    ],
  });
  const a = h1.index;
  const b = m5.index;
  return [
    {
      title: '1. H1 — Toàn cảnh Market Maker Buy Model',
      caption: 'Vùng tích luỹ gốc → giá giảm theo bậc thang → đảo chiều tại PD array khung lớn (SMR) → đi lên lấy lại từng bậc. Mỗi bậc cũ là một mức chốt lời.',
      candles: h1.candles,
      annotations: [
        { kind: 'zone', from: 0, to: a('origin'), top: 119.6, bottom: 117.2, label: 'Tích luỹ gốc', tone: 'muted' },
        { kind: 'mark', at: a('s2'), price: 113, label: 'Bán bậc thang', tone: 'bear' },
        { kind: 'line', price: 109.4, from: a('s3'), label: 'TP1 (bậc 3)', tone: 'muted', dashed: true },
        { kind: 'line', price: 112.6, from: a('s2'), label: 'TP2 (bậc 2)', tone: 'muted', dashed: true },
        { kind: 'line', price: 115.8, from: a('s1'), label: 'TP3 (bậc 1)', tone: 'muted', dashed: true },
        { kind: 'zone', from: a('smr') - 4, to: a('entry') + 4, top: 104, bottom: 102.5, label: 'PD array khung lớn', tone: 'bull' },
        { kind: 'mark', at: a('smr'), price: 102.6, label: 'SMR', tone: 'accent', below: true },
        { kind: 'mark', at: a('tp'), price: 119, label: 'Về vùng gốc', tone: 'bull' },
      ],
    },
    {
      title: '2. M5 — SMR: quét tại PD array → MSS → vào',
      caption: 'Giá chạm PD array khung lớn, quét đáy rồi MSS tăng để lại FVG → mua. Đây là điểm bắt đầu chương trình mua.',
      candles: m5.candles,
      annotations: [
        { kind: 'zone', from: 0, to: b('entry') + 4, top: 104, bottom: 102.5, label: 'PD array khung lớn', tone: 'bull' },
        { kind: 'mark', at: b('smr'), price: 102.6, label: '1. Quét = SMR', tone: 'accent', below: true },
        { kind: 'line', price: 105, from: b('lh'), to: b('mss'), label: '', tone: 'accent', dashed: true },
        { kind: 'mark', at: b('mss'), price: 105.6, label: '2. MSS', tone: 'accent' },
        { kind: 'zone', from: b('mss'), to: b('entry') + 2, top: 104.3, bottom: 104, label: 'FVG', tone: 'bull' },
        { kind: 'mark', at: b('entry'), price: 104.2, label: '3. Entry', tone: 'bull', below: true },
        { kind: 'line', price: 102.3, from: b('smr'), to: b('entry') + 10, label: 'SL', tone: 'bear', dashed: true },
      ],
    },
  ];
}

function volumeProfileVwap(): ChartSlide[] {
  const p = buildPath({
    start: 103,
    noise: 0.59,
    legs: [
      leg(104.5, 5, { band: [102.8, 105.2] }), leg(103.2, 5, { band: [102.6, 105] }), leg(104.4, 5, { band: [103, 105.2] }), leg(103.6, 5, { band: [102.8, 105] }),
      leg(104.3, 5, { band: [103, 105.2] }), leg(104, 5, { name: 'yesterdayEnd', band: [103.2, 105] }),
      leg(106, 4, { open: 105.6 }), leg(107, 4), leg(106.3, 3), leg(107.6, 4, { name: 'h1', high: 107.8 }), leg(106, 4), leg(105.3, 3, { name: 'entry', low: 105 }),
      leg(106.5, 3), leg(108, 5), leg(109.4, 6, { name: 'tp', high: 109.6 }), leg(109, 3),
    ],
  });
  const i = p.index;
  const last = p.candles.length - 1;
  return [
    {
      title: 'M15 — Value Area hôm qua + VWAP hôm nay',
      caption: 'Hôm qua giá giao dịch nhiều nhất quanh 104 (POC), 70% khối lượng trong 103–105. Hôm nay mở trên Value Area và giữ trên VWAP → chờ giá hồi về VAH cũ trùng VWAP để mua.',
      candles: p.candles,
      annotations: [
        { kind: 'divider', at: i('yesterdayEnd') + 1, label: 'Phiên hôm nay' },
        { kind: 'zone', from: 0, to: i('yesterdayEnd'), top: 105, bottom: 103, label: 'Value Area hôm qua (70% KL)', tone: 'muted' },
        { kind: 'line', price: 104, from: 0, to: i('yesterdayEnd'), label: 'POC', tone: 'accent', dashed: true },
        { kind: 'line', price: 105, from: i('yesterdayEnd'), to: i('entry') + 12, label: 'VAH cũ', tone: 'muted', dashed: true },
        { kind: 'segment', from: i('yesterdayEnd') + 1, fromPrice: 105.7, to: i('h1'), toPrice: 106.3, label: '', tone: 'bull' },
        { kind: 'segment', from: i('h1'), fromPrice: 106.3, to: i('entry'), toPrice: 105.4, label: '', tone: 'bull' },
        { kind: 'segment', from: i('entry'), fromPrice: 105.4, to: last, toPrice: 107.4, label: 'VWAP', tone: 'bull' },
        { kind: 'mark', at: i('entry'), price: 105, label: 'Entry: VAH ≈ VWAP', tone: 'bull', below: true },
        { kind: 'line', price: 104.3, from: i('entry') - 2, to: i('entry') + 5, label: 'SL', tone: 'bear', dashed: true },
        { kind: 'mark', at: i('tp'), price: 109.6, label: 'Mục tiêu', tone: 'bull' },
      ],
    },
  ];
}

export const COMBO_SLIDES: Record<string, ChartSlide[]> = {
  'sweep-choch-fvg': sweepChochFvg(),
  'htf-poi-ltf': htfPoiLtf(),
  'sweep-mss-ob': sweepMssOb(),
  'idm-ob': idmOb(),
  'continuation-ob': continuationOb(),
  'po3-killzone': po3Killzone(),
  unicorn: unicorn(),
  'ote-ob': oteOb(),
  'silver-bullet-fvg': silverBullet(),
  'spring-choch': springChoch(),
  'breakout-retest-pin': breakoutRetest(),
  crt: crt(),
  cisd: cisd(),
  quasimodo: quasimodo(),
  'utad-lpsy': utadLpsy(),
  'sweep-ifvg': sweepIfvg(),
  'asian-judas': asianJudas(),
  'pdh-pdl-sweep': pdhPdlSweep(),
  'orb-ny': orbNy(),
  'smt-sweep': smtSweep(),
  'opening-gap-fvg': openingGapFvg(),
  mmxm: mmxm(),
  'volume-profile-vwap': volumeProfileVwap(),
};
