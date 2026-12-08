import { localizeCourse } from '../../i18n/localizeCourse';
import type { CourseModule } from '../../types/course';
import { BASICS_MODULE } from './basics';
import { COMBO_DISTINCTIONS as RAW_COMBO_DISTINCTIONS } from './comboDistinctions';
import { COMBOS as RAW_COMBOS } from './combos';
import { TRADING_PROCESS as RAW_TRADING_PROCESS, TRADING_PROCESS_EXAMPLE as RAW_TRADING_PROCESS_EXAMPLE } from './process';
import { GLOSSARY as RAW_GLOSSARY } from './glossary';
import { ICT_MODULE } from './ict';
import { JOURNALING_MODULE } from './journaling';
import { NEWS_MODULE } from './news';
import { PRICE_ACTION_MODULE } from './priceAction';
import { PSYCHOLOGY_MODULE } from './psychology';
import { SMC_MODULE } from './smc';
import { VOLUME_MODULE } from './volume';
import { WYCKOFF_MODULE } from './wyckoff';

export const COURSE_MODULES: CourseModule[] = localizeCourse([BASICS_MODULE, NEWS_MODULE, PRICE_ACTION_MODULE, VOLUME_MODULE, WYCKOFF_MODULE, SMC_MODULE, ICT_MODULE, PSYCHOLOGY_MODULE, JOURNALING_MODULE]);
export const COMBOS = localizeCourse(RAW_COMBOS);

/** 3 phần lớn của lộ trình; các module nằm đúng thứ tự trong COURSE_MODULES. */
export const COURSE_PARTS: { index: number; moduleIds: string[] }[] = [
  { index: 1, moduleIds: ['basics', 'news'] },
  { index: 2, moduleIds: ['price-action', 'volume', 'wyckoff'] },
  { index: 3, moduleIds: ['smc', 'ict'] },
  { index: 4, moduleIds: ['psychology', 'journaling'] },
];
export const TRADING_PROCESS = localizeCourse(RAW_TRADING_PROCESS);
export const TRADING_PROCESS_EXAMPLE = localizeCourse(RAW_TRADING_PROCESS_EXAMPLE);
export const GLOSSARY = localizeCourse(RAW_GLOSSARY);
export const COMBO_DISTINCTIONS = localizeCourse(RAW_COMBO_DISTINCTIONS);
