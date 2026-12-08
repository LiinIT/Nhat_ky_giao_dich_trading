import { describe, expect, it } from 'vitest';
import { COMBOS, COURSE_MODULES } from '../constants/course';
import { comboUnlockIndex, isFullPassCode, withFullPass, lessonOrder, lessonStatuses, missingRequirements, nextLessonId, previousLessonId, sortCombosByUnlock } from './courseLock';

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

describe('sortCombosByUnlock', () => {
  const order = ['a', 'b', 'c', 'd'];
  const combo = (id: string, requires: string[]) => ({ ...COMBOS[0], id, requires });
  const late = combo('late', ['a', 'd']);
  const early = combo('early', ['b']);
  const middle = combo('middle', ['a', 'c']);

  it('orders locked combos by where they unlock on the path', () => {
    expect(comboUnlockIndex(late, order)).toBe(3);
    expect(sortCombosByUnlock([late, middle, early], order, new Set()).map((item) => item.id)).toEqual(['early', 'middle', 'late']);
  });

  it('puts unlocked combos first', () => {
    const completed = new Set(['a', 'd']);
    expect(sortCombosByUnlock([early, middle, late], order, completed).map((item) => item.id)).toEqual(['late', 'early', 'middle']);
  });
});

describe('full pass', () => {
  it('accepts only the exact code, ignoring surrounding spaces', () => {
    expect(isFullPassCode(' Liin ')).toBe(true);
    expect(isFullPassCode('liin')).toBe(false);
    expect(isFullPassCode('')).toBe(false);
  });

  it('opens locked and quiz lessons but keeps finished ones', () => {
    expect(withFullPass('locked')).toBe('open');
    expect(withFullPass('quiz')).toBe('open');
    expect(withFullPass('done')).toBe('done');
  });
});
