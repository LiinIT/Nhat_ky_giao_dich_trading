import { basicsEn } from './basics';
import { priceActionEn } from './priceAction';
import { smcEn } from './smc';
import { ictEn } from './ict';
import { newsEn } from './news';
import { volumeEn } from './volume';
import { wyckoffEn } from './wyckoff';
import { psychologyEn } from './psychology';
import { journalingEn } from './journaling';
import { processEn } from './process';
import { comboChartsEn } from './comboCharts';
import { comboExamplesEn } from './comboExamples';
import { combosEn } from './combos';
import { glossaryEn } from './glossary';
import { comboDistinctionsEn } from './comboDistinctions';
import { quizAnswersEn } from './quizAnswers';

export const COURSE_EN: Record<string, string> = {
  ...basicsEn,
  ...priceActionEn,
  ...smcEn,
  ...ictEn,
  ...wyckoffEn,
  ...psychologyEn,
  ...journalingEn,
  ...processEn,
  ...comboChartsEn,
  ...comboExamplesEn,
  ...combosEn,
  ...glossaryEn,
  ...comboDistinctionsEn,
  ...newsEn,
  ...volumeEn,
  ...quizAnswersEn,
};
