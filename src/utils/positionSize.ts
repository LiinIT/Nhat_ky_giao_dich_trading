import { i18n } from '../i18n';
export interface InstrumentPreset {
  id: string;
  label: string;
  unitsPerLot: number;
  lotLabel: string;
}

export const INSTRUMENT_PRESETS: InstrumentPreset[] = [
  { id: 'forex', label: 'Forex (1 lot = 100.000)', unitsPerLot: 100_000, lotLabel: 'lot' },
  { id: 'gold', label: i18n.t('analysis.goldXau1Lot'), unitsPerLot: 100, lotLabel: 'lot' },
  { id: 'crypto', label: i18n.t('analysis.cryptoCoinUnits'), unitsPerLot: 1, lotLabel: 'coin' },
  { id: 'stock_vn', label: i18n.t('analysis.vnStocks1Lot'), unitsPerLot: 100, lotLabel: i18n.t('analysis.lot') },
  { id: 'vn30f', label: i18n.t('analysis.vn30fDerivatives100000'), unitsPerLot: 100_000, lotLabel: i18n.t('analysis.contract') },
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
