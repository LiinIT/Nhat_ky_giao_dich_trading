export interface InstrumentPreset {
  id: string;
  label: string;
  unitsPerLot: number;
  lotLabel: string;
}

export const INSTRUMENT_PRESETS: InstrumentPreset[] = [
  { id: 'forex', label: 'Forex (1 lot = 100.000)', unitsPerLot: 100_000, lotLabel: 'lot' },
  { id: 'gold', label: 'Vàng XAU (1 lot = 100 oz)', unitsPerLot: 100, lotLabel: 'lot' },
  { id: 'crypto', label: 'Crypto (đơn vị coin)', unitsPerLot: 1, lotLabel: 'coin' },
  { id: 'stock_vn', label: 'Cổ phiếu VN (1 lô = 100 cp)', unitsPerLot: 100, lotLabel: 'lô' },
  { id: 'vn30f', label: 'Phái sinh VN30F (100.000đ/điểm)', unitsPerLot: 100_000, lotLabel: 'hợp đồng' },
];

export interface PositionSizeInput {
  balance: number;
  riskPercent: number;
  entry: number;
  stopLoss: number;
  unitsPerLot: number;
  quoteToAccountRate: number;
}

export interface PositionSizeResult {
  riskAmount: number;
  stopDistance: number;
  units: number;
  lots: number;
}

export function calculatePositionSize(input: PositionSizeInput): PositionSizeResult | null {
  const stopDistance = Math.abs(input.entry - input.stopLoss);
  if (input.balance <= 0 || input.riskPercent <= 0 || stopDistance === 0 || input.quoteToAccountRate <= 0) return null;
  const riskAmount = (input.balance * input.riskPercent) / 100;
  const units = riskAmount / (stopDistance * input.quoteToAccountRate);
  return { riskAmount, stopDistance, units, lots: units / input.unitsPerLot };
}
