import { i18n } from '../../i18n';
export interface GuideSection {
  id: string;
  title: string;
  items: string[];
}

export const QUICK_START: GuideSection = {
  id: 'start',
  title: i18n.t('guide.quickStart'),
  items: [
    i18n.t('guide.goAccountsCreateTrading'),
    i18n.t('guide.goJournalLogTrade'),
    i18n.t('guide.fillTrendPatternPsychology'),
    i18n.t('guide.goAnalysisReviewSee'),
    i18n.t('guide.goAccountsRiskManagement'),
  ],
};

export const PAGE_GUIDES: GuideSection[] = [
  { id: 'overview', title: i18n.t('guide.overview'), items: [i18n.t('guide.vietnamClockForexSessions'), i18n.t('guide.monthlyStatsLast5'), i18n.t('guide.hotNewsLast24h')] },
  { id: 'news', title: i18n.t('guide.news'), items: [i18n.t('guide.economicCalendarWeekNext'), i18n.t('guide.whenCountdownReaches0'), i18n.t('guide.articlesFromVnexpressCafef')] },
  { id: 'journal', title: i18n.t('guide.journal'), items: [i18n.t('guide.tradeTableHasSelectable'), i18n.t('guide.exitTypesDetectedAutomatically'), i18n.t('guide.mt5CsvImportSkips')] },
  { id: 'analysis', title: i18n.t('guide.analysisReview'), items: [i18n.t('guide.allTimeKpisEquity'), i18n.t('guide.statsSetupPsychologySession'), i18n.t('guide.preTradeChecklistPeriodic')] },
  { id: 'bets', title: i18n.t('guide.newsBets'), items: [i18n.t('guide.polymarketMarketsEachRelease'), i18n.t('guide.marketsVolumeUnder20k'), i18n.t('guide.eachMarketHasXauusd')] },
  { id: 'friends', title: i18n.t('guide.friends'), items: [i18n.t('guide.setUsernamePrivacyAccounts'), i18n.t('guide.findFriendsUsernameName'), i18n.t('guide.viewFriendsJournalsRead')] },
  { id: 'course', title: i18n.t('guide.course'), items: [i18n.t('guide.priceActionSmcIct'), i18n.t('guide.combinedSetupsAdvancedSteps'), i18n.t('guide.clickCircleMarkLesson')] },
  { id: 'market', title: i18n.t('guide.marketAnalysis'), items: [i18n.t('guide.currencyStrengthWeek24h'), i18n.t('guide.optionalAiSectionRuns')] },
];

export const MT5_IMPORT: GuideSection = {
  id: 'mt5',
  title: i18n.t('guide.importTradesFromMt5'),
  items: [
    i18n.t('guide.mt5ToolboxCtrlT'),
    i18n.t('guide.rightClickReportHtml'),
    i18n.t('guide.journalImportChooseAccount'),
    i18n.t('guide.mt5ReportsChooseServer'),
    i18n.t('guide.duplicateTradesTicketSame'),
  ],
};

export const DATA_SOURCES: GuideSection = {
  id: 'data',
  title: i18n.t('guide.dataSourcesRefreshRate'),
  items: [
    i18n.t('guide.economicCalendarForexfactoryWeek'),
    i18n.t('guide.betProbabilitiesPolymarketArticles'),
    i18n.t('guide.dataRefreshesEvery5'),
    i18n.t('guide.headlineUpDownLabels'),
  ],
};

export const SHORTCUTS: [string, string][] = [
  ['N', i18n.t('guide.logNewTrade')],
  ['/', i18n.t('guide.searchJournal')],
  ['1 – 9', i18n.t('guide.jumpBetweenPagesMenu')],
  ['Esc', i18n.t('guide.closePopup')],
];

export const DISCLAIMER: string[] = [
  i18n.t('guide.appPersonalJournalingStatistics'),
  i18n.t('guide.dataFromThirdParties'),
  i18n.t('guide.aiGeneratedAnalysisMay'),
  i18n.t('guide.tradingForexGoldCrypto'),
  i18n.t('guide.journalDataStoredSupabase'),
  i18n.t('guide.serviceProvidedAsMay'),
];
