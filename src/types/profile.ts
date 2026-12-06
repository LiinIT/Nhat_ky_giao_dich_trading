export interface OptionLists {
  assets: string[];
  timeframes: string[];
  trends: string[];
  volatilityPatterns: string[];
  psychology: string[];
  entryFactors: string[];
  riskRewards: string[];
  rrResults: string[];
}

export interface RiskLimits {
  dailyLossLimitR: number | null;
  maxTradesPerDay: number | null;
  maxConsecutiveLosses: number | null;
}

export interface ProfileSettings {
  theme?: 'dark' | 'light' | 'green';
  options?: Partial<OptionLists>;
  riskLimits?: Partial<RiskLimits>;
}

export interface Profile {
  id: string;
  display_name: string | null;
  settings: ProfileSettings;
}
