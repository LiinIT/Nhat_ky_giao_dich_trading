export interface EntryFactorGroup {
  id: string;
  label: string;
  factors: string[];
}

export const ENTRY_FACTOR_GROUPS: EntryFactorGroup[] = [
  {
    id: 'smc',
    label: 'SMC',
    factors: [
      'BOS (phá cấu trúc)', 'CHoCH (đổi tính chất)', 'Order Block', 'Extreme OB', 'Decisional OB', 'Breaker Block',
      'Mitigation Block', 'FVG / Imbalance', 'Liquidity sweep', 'Inducement (IDM)', 'Premium / Discount',
      'Equal High / Equal Low', 'Internal liquidity', 'External liquidity', 'Supply / Demand zone', 'SFP (swing failure)',
    ],
  },
  {
    id: 'ict',
    label: 'ICT',
    factors: [
      'Kill Zone London', 'Kill Zone New York', 'Silver Bullet', 'OTE (62–79%)', 'MSS (market structure shift)',
      'Displacement', 'Judas Swing', 'Turtle Soup', 'Inversion FVG (IFVG)', 'BPR (balanced price range)',
      'Consequent Encroachment (CE)', 'Rejection Block', 'Propulsion Block', 'Liquidity void', 'NWOG / NDOG',
      'SMT divergence', 'Daily bias', 'Midnight open',
    ],
  },
  {
    id: 'price-action',
    label: 'Price Action',
    factors: [
      'Hỗ trợ / Kháng cự', 'Trendline', 'Kênh giá', 'Breakout', 'Retest', 'Pullback', 'Fake breakout',
      'HH-HL / LH-LL', 'Pin bar', 'Engulfing', 'Inside bar', 'Outside bar', 'Doji', 'Hammer / Shooting star',
      'Morning / Evening star', 'Hai đỉnh / Hai đáy', 'Vai đầu vai', 'Tam giác', 'Cờ / Cờ đuôi nheo', 'Nêm',
    ],
  },
  {
    id: 'po3',
    label: 'PO3 / AMD',
    factors: [
      'Accumulation (tích luỹ)', 'Manipulation (thao túng)', 'Distribution (phân phối)', 'Asian range',
      'London manipulation', 'New York distribution', 'Daily open', 'Weekly open', 'Quét đỉnh/đáy phiên Á',
    ],
  },
  {
    id: 'wyckoff',
    label: 'Wyckoff',
    factors: ['Spring', 'Upthrust / UTAD', 'SOS (sign of strength)', 'SOW (sign of weakness)', 'LPS / LPSY', 'Selling climax', 'Buying climax', 'Re-accumulation', 'Re-distribution'],
  },
  {
    id: 'indicators',
    label: 'Fibonacci & chỉ báo',
    factors: [
      'Fibonacci retracement', 'Fibonacci extension', 'EMA / MA', 'EMA cross', 'RSI phân kỳ', 'RSI quá mua / quá bán',
      'MACD', 'Bollinger Bands', 'VWAP', 'Volume tăng đột biến', 'Pivot points', 'Ichimoku',
    ],
  },
  {
    id: 'context',
    label: 'Cơ bản & bối cảnh',
    factors: ['Tin tức kinh tế', 'Cùng xu hướng khung lớn', 'Tương quan DXY', 'Sentiment / COT', 'Giờ mở phiên', 'Đầu tuần / cuối tuần'],
  },
];

export const CUSTOM_GROUP_ID = 'custom';
export const CUSTOM_GROUP_LABEL = 'Của bạn';

const GROUP_BY_FACTOR = new Map<string, string>(
  ENTRY_FACTOR_GROUPS.flatMap((group) => group.factors.map((factor) => [factor.toLowerCase(), group.label] as [string, string])),
);

export function methodologyOf(factor: string): string {
  return GROUP_BY_FACTOR.get(factor.toLowerCase()) ?? CUSTOM_GROUP_LABEL;
}
