import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '../constants/course';
import { findConceptModule } from './courseSearch';
import { courseLessonPath, newsLessonId } from './newsLessons';

describe('newsLessonId', () => {
  it('maps calendar releases to the matching course lesson', () => {
    expect(newsLessonId('Non-Farm Employment Change')).toBe('news-nfp');
    expect(newsLessonId('Core CPI m/m')).toBe('news-cpi');
    expect(newsLessonId('FOMC Statement')).toBe('news-fomc');
    expect(newsLessonId('ISM Services PMI')).toBe('news-tier2');
    expect(newsLessonId('Bank Holiday')).toBeNull();
  });

  it('only links to lessons that exist', () => {
    const ids = ['Non-Farm Employment Change', 'Core CPI m/m', 'FOMC Statement', 'GDP q/q'].map(newsLessonId);
    expect(ids.filter((id) => !id || !findConceptModule(COURSE_MODULES, id))).toEqual([]);
    expect(courseLessonPath('news-cpi')).toBe('/course?concept=news-cpi');
  });
});
