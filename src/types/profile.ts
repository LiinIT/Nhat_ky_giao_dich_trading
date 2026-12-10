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
  amountPerR: number | null;
  dailyLossLimitR: number | null;
  maxTradesPerDay: number | null;
  maxConsecutiveLosses: number | null;
}

export interface ProfileSettings {
  theme?: 'dark' | 'light' | 'green' | 'black';
  language?: 'vi' | 'en';
  options?: Partial<OptionLists>;
  riskLimits?: Partial<RiskLimits>;
}

export interface Profile {
  id: string;
  display_name: string | null;
  username: string | null;
  is_discoverable: boolean;
  share_with_friends: boolean;
  settings: ProfileSettings;
}
