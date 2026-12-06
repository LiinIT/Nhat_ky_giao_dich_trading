export interface OptionLists {
  assets: string[];
  timeframes: string[];
  trends: string[];
  volatilityPatterns: string[];
  psychology: string[];
  entryFactors: string[];
}

export interface ProfileSettings {
  options?: Partial<OptionLists>;
}

export interface Profile {
  id: string;
  display_name: string | null;
  settings: ProfileSettings;
}
