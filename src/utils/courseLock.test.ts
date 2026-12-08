import { describe, expect, it } from 'vitest';
import { COMBOS, COURSE_MODULES } from '../constants/course';
import { lessonOrder, lessonStatuses, missingRequirements, nextLessonId, previousLessonId } from './courseLock';

const order = ['a', 'b', 'c'];
const state = (completed: string[], quiz: string[]) => ({ completedIds: new Set(completed), passedQuizIds: new Set(quiz) });

describe('lessonStatuses', () => {
  it('opens only the first lesson at the start', () => {
    expect([...lessonStatuses(order, state([], [])).values()]).toEqual(['open', 'locked', 'locked']);
  });

  it('asks for a quiz on the previous lesson before opening the next one', () => {
    expect([...lessonStatuses(order, state(['a'], [])).values()]).toEqual(['done', 'quiz', 'locked']);
  });

  it('opens the next lesson once the quiz is passed', () => {
    expect([...lessonStatuses(order, state(['a'], ['a'])).values()]).toEqual(['done', 'open', 'locked']);
  });

  it('keeps later lessons locked even if they were completed out of order', () => {
    expect([...lessonStatuses(order, state(['a', 'c'], ['a'])).values()]).toEqual(['done', 'open', 'locked']);
  });

  it('finds neighbours in the path', () => {
    expect(previousLessonId(order, 'a')).toBeNull();
    expect(previousLessonId(order, 'b')).toBe('a');
    expect(nextLessonId(order, 'c')).toBeNull();
  });
});

describe('combo requirements', () => {
  const ids = new Set(lessonOrder(COURSE_MODULES));

  it('every combo requires at least one existing lesson', () => {
    for (const combo of COMBOS) {
      expect(combo.requires.length, combo.id).toBeGreaterThan(0);
      for (const conceptId of combo.requires) expect(ids.has(conceptId), `${combo.id} → ${conceptId}`).toBe(true);
    }
  });

  it('lists the lessons still missing', () => {
    const combo = COMBOS[0];
    expect(missingRequirements(combo, new Set())).toEqual(combo.requires);
    expect(missingRequirements(combo, new Set(combo.requires))).toEqual([]);
  });
});
