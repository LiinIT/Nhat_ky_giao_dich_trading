import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '../constants/course';
import { buildLessonQuiz, maskLessonName } from './courseQuiz';

const prompts = { whichLesson: (summary: string) => `Q1 ${summary}`, whichSign: (name: string) => `Q2 ${name}`, whichUse: (name: string) => `Q3 ${name}` };
const concepts = COURSE_MODULES.flatMap((module) => module.concepts);

describe('buildLessonQuiz', () => {
  it('builds 3 questions with 4 distinct options and a valid answer for every lesson', () => {
    for (const concept of concepts) {
      const quiz = buildLessonQuiz(concept, COURSE_MODULES, prompts);
      expect(quiz.length, concept.id).toBe(3);
      for (const question of quiz) {
        expect(new Set(question.options).size, question.id).toBe(4);
        expect(question.options[question.answerIndex], question.id).toBeDefined();
      }
      expect(quiz[0].options[quiz[0].answerIndex]).toBe(concept.name);
      expect(concept.identify).toContain(quiz[1].options[quiz[1].answerIndex]);
      expect(concept.use).toContain(quiz[2].options[quiz[2].answerIndex]);
    }
  });

  it('never uses a wrong option that mentions the lesson itself', () => {
    for (const concept of concepts) {
      for (const question of buildLessonQuiz(concept, COURSE_MODULES, prompts).slice(1)) {
        question.options.forEach((option, index) => {
          if (index !== question.answerIndex) expect(maskLessonName(option, concept), `${question.id}: ${option}`).toBe(option);
        });
      }
    }
  });

  it('is stable per attempt and changes on retry', () => {
    const concept = concepts[3];
    expect(buildLessonQuiz(concept, COURSE_MODULES, prompts, 0)).toEqual(buildLessonQuiz(concept, COURSE_MODULES, prompts, 0));
    const attempts = [0, 1, 2, 3].map((attempt) => JSON.stringify(buildLessonQuiz(concept, COURSE_MODULES, prompts, attempt)));
    expect(new Set(attempts).size).toBeGreaterThan(1);
  });

  it('hides the lesson name inside the summary', () => {
    const concept = { ...concepts[0], name: 'Order Block', short: 'OB', summary: 'Order Block (OB) là vùng nến cuối.' };
    expect(maskLessonName(concept.summary, concept)).not.toMatch(/Order Block|OB/);
  });
});
