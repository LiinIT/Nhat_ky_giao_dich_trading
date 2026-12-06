import type { OptionLists } from '../types/profile';
import type { Bias } from '../types/news';
import type { ExitType, TradeResult } from '../types/trade';
import { i18n } from '.';

export type MarketType = 'forex' | 'crypto' | 'stock_vn' | 'derivative_vn' | 'stock_us' | 'commodity';

export const resultLabel = (result: TradeResult) => i18n.t(`result.${result}`);
export const exitTypeLabel = (exitType: ExitType) => i18n.t(`exitType.${exitType}`);
export const biasLabel = (bias: Bias) => i18n.t(`bias.${bias}`);
export const marketTypeLabel = (marketType: MarketType) => i18n.t(`marketType.${marketType}`);
export const optionListLabel = (list: keyof OptionLists) => i18n.t(`optionList.${list}`);
