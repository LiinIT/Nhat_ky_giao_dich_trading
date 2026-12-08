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
      'BOS (phá cấu trúc)', 'CHoCH (đổi tính chất)', 'Order Block', 'Extreme OB', 'Decisional OB', 'Breaker Block', 'Mitigation Block',
      'FVG / Imbalance', 'Liquidity sweep', 'Inducement (IDM)', 'Premium / Discount', 'Equal High / Equal Low', 'Internal liquidity',
      'External liquidity', 'Supply / Demand zone', 'SFP (swing failure)', 'BSL (buy-side liquidity)', 'SSL (sell-side liquidity)',
      'Liquidity pool', 'Trendline liquidity', 'Stop hunt', 'Strong high / Weak low', 'Swing high / Swing low', 'Internal BOS (iBOS)',
      'Double BOS', 'CHoCH khung nhỏ (LTF)', 'POI khung lớn (HTF)', 'Refined OB', 'Order flow', 'Mitigation', 'SR flip',
      'Supply / Demand flip', 'Engineered liquidity', 'Compression trước POI', 'Quasimodo (QML)',
    ],
  },
  {
    id: 'ict',
    label: 'ICT',
    factors: [
      'Kill Zone London', 'Kill Zone New York', 'Silver Bullet', 'OTE (62–79%)', 'MSS (market structure shift)', 'Displacement',
      'Judas Swing', 'Turtle Soup', 'Inversion FVG (IFVG)', 'BPR (balanced price range)', 'Consequent Encroachment (CE)', 'Rejection Block',
      'Propulsion Block', 'Liquidity void', 'NWOG / NDOG', 'SMT divergence', 'Daily bias', 'Midnight open', 'Kill Zone Asia',
      'London close', 'CISD (change in state of delivery)', 'CRT (candle range theory)', 'Unicorn model', 'Market Maker Model (MMXM)',
      'SMR (smart money reversal)', 'Draw on liquidity (DOL)', 'PD array', 'PDH / PDL', 'PWH / PWL', 'Previous month high / low',
      'Equilibrium 50%', 'Volume imbalance', 'Opening gap', 'Breakaway gap', 'Mean threshold', 'IPDA 20/40/60',
      'ORB (opening range breakout)', 'Weekly profile', 'Standard deviation projection', 'True day open', 'NY AM session', 'NY PM session',
      'Liquidity run',
    ],
  },
  {
    id: 'price-action',
    label: 'Price Action',
    factors: [
      'Hỗ trợ / Kháng cự', 'Trendline', 'Kênh giá', 'Breakout', 'Retest', 'Pullback', 'Fake breakout', 'HH-HL / LH-LL', 'Pin bar',
      'Engulfing', 'Inside bar', 'Outside bar', 'Doji', 'Hammer / Shooting star', 'Morning / Evening star', 'Hai đỉnh / Hai đáy',
      'Vai đầu vai', 'Tam giác', 'Cờ / Cờ đuôi nheo', 'Nêm', 'Vai đầu vai ngược', 'Ba đỉnh / Ba đáy', 'Rectangle / Range', 'Cup & handle',
      'Rounding bottom', 'Measured move', 'Fakey', '2B pattern', 'Rejection wick', 'Momentum candle', 'Marubozu', 'Harami',
      'Tweezer top / bottom', 'Piercing / Dark cloud cover', 'Three white soldiers / Three black crows', 'Spinning top',
      'Số tròn (round number)', 'Compression trước breakout', 'Higher timeframe level',
    ],
  },
  {
    id: 'po3',
    label: 'PO3 / AMD',
    factors: [
      'Accumulation (tích luỹ)', 'Manipulation (thao túng)', 'Distribution (phân phối)', 'Asian range', 'London manipulation',
      'New York distribution', 'Daily open', 'Weekly open', 'Quét đỉnh/đáy phiên Á', 'London open', 'New York open', 'Frankfurt open',
      'PO3 nến ngày', 'PO3 nến tuần', 'Asian high / low',
    ],
  },
  {
    id: 'wyckoff',
    label: 'Wyckoff',
    factors: [
      'Spring', 'Upthrust / UTAD', 'SOS (sign of strength)', 'SOW (sign of weakness)', 'LPS / LPSY', 'Selling climax', 'Buying climax',
      'Re-accumulation', 'Re-distribution', 'PS (preliminary support)', 'AR (automatic rally)', 'ST (secondary test)', 'Test sau Spring',
      'JAC (jump across the creek)', 'BUEC (back up to edge of creek)', 'Trading range Wyckoff', 'Shakeout', 'UT (upthrust)',
      'PSY (preliminary supply)',
    ],
  },
  {
    id: 'indicators',
    label: 'Fibonacci & chỉ báo',
    factors: [
      'Fibonacci retracement', 'Fibonacci extension', 'EMA / MA', 'EMA cross', 'RSI phân kỳ', 'RSI quá mua / quá bán', 'MACD',
      'Bollinger Bands', 'VWAP', 'Volume tăng đột biến', 'Pivot points', 'Ichimoku', 'EMA 20', 'EMA 50', 'EMA 200', 'SMA 200', 'MA ribbon',
      'MACD phân kỳ', 'MACD cross', 'Phân kỳ ẩn (hidden divergence)', 'Stochastic', 'Stochastic RSI', 'ATR', 'ADX', 'CCI', 'Parabolic SAR',
      'Supertrend', 'Keltner channel', 'Donchian channel', 'OBV', 'MFI', 'Heikin Ashi', 'Anchored VWAP', 'VWAP bands', 'Camarilla pivot',
      'Fibonacci 0.5', 'Fibonacci 0.618 (golden)', 'Fibonacci 0.705', 'Fibonacci 0.786', 'Fibonacci -0.27 / -0.62 (target)',
    ],
  },
  {
    id: 'volume',
    label: 'Volume & Order flow',
    factors: [
      'Volume Profile POC', 'VAH / VAL', 'HVN / LVN', 'Naked POC', 'Market profile', 'Delta / Cumulative delta', 'Footprint absorption',
      'Order book / DOM', 'Open interest', 'Funding rate', 'Liquidation levels', 'Tick volume phân kỳ',
      'Volume xác nhận phá vỡ', 'Volume cạn khi hồi', 'Hấp thụ volume', 'No demand / No supply', 'Nỗ lực – kết quả (VSA)',
    ],
  },
  {
    id: 'harmonic',
    label: 'Harmonic & Elliott',
    factors: [
      'Gartley', 'Bat', 'Butterfly', 'Crab', 'Shark', 'Cypher', 'ABCD', 'Three drives', 'Sóng 3 Elliott', 'Kết thúc sóng 5',
      'Sóng điều chỉnh ABC', 'Tam giác Elliott',
    ],
  },
  {
    id: 'context',
    label: 'Cơ bản & bối cảnh',
    factors: [
      'Tin tức kinh tế', 'Cùng xu hướng khung lớn', 'Tương quan DXY', 'Sentiment / COT', 'Giờ mở phiên', 'Đầu tuần / cuối tuần', 'Tin CPI',
      'Tin NFP', 'FOMC / lãi suất', 'Trước / sau tin', 'Bias ngày', 'Bias tuần', 'Đa khung thời gian (MTF)', 'Tương quan vàng – USD',
      'Tương quan NQ / ES', 'Lợi suất trái phiếu (yields)', 'Risk-on / Risk-off', 'Seasonality', 'Gap cuối tuần',
      'Thanh khoản thấp (lễ / cuối năm)', 'Biến động cao (ATR lớn)', 'Thị trường đi ngang',
    ],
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
