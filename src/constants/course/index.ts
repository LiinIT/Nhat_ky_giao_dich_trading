import type { CourseModule } from '../../types/course';
import { BASICS_MODULE } from './basics';
import { ICT_MODULE } from './ict';
import { PRICE_ACTION_MODULE } from './priceAction';
import { SMC_MODULE } from './smc';
import { WYCKOFF_MODULE } from './wyckoff';

export const COURSE_MODULES: CourseModule[] = [BASICS_MODULE, PRICE_ACTION_MODULE, SMC_MODULE, ICT_MODULE, WYCKOFF_MODULE];

export { COMBOS, TRADING_PROCESS } from './combos';
export { GLOSSARY } from './glossary';
