import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '../constants/course';
import { translateCourseData } from '../i18n/localizeCourse';
import { COURSE_EN } from '../i18n/locales/en/course';
import { buildLessonQuiz, isOrderCorrect, maskLessonName, maskedLessonDiagram, shuffledOrder, splitIntoPieces } from './courseQuiz';

const prompts = { chooseLesson: (summary: string) => `Q1 ${summary}`, orderSign: (name: string) => `Q2 ${name}`, orderUse: (name: string) => `Q3 ${name}` };
const concepts = COURSE_MODULES.flatMap((module) => module.concepts);

describe('buildLessonQuiz', () => {
  it('builds a lesson-name choice and 2 word-order questions for every lesson', () => {
    for (const module of COURSE_MODULES) {
      for (const concept of module.concepts) {
        const quiz = buildLessonQuiz(concept, COURSE_MODULES, prompts);
        expect(quiz.map((question) => question.kind), concept.id).toEqual(['choice', 'order', 'order']);
        const [choice, signQuestion, useQuestion] = quiz;
        if (choice.kind !== 'choice' || signQuestion.kind !== 'order' || useQuestion.kind !== 'order') throw new Error('kind');
        expect(choice.options, concept.id).toHaveLength(4);
        expect(new Set(choice.options).size, concept.id).toBe(4);
        expect(choice.options[choice.correctIndex], concept.id).toBe(concept.name);
        expect(choice.options.filter((option) => option === concept.name), concept.id).toHaveLength(1);
        const moduleNames = module.concepts.map((item) => item.name);
        if (module.concepts.length >= 4) expect(choice.options.every((option) => moduleNames.includes(option)), `${concept.id} same module`).toBe(true);
        expect(concept.identify).toContain(signQuestion.pieces.join(' '));
        expect(concept.use).toContain(useQuestion.pieces.join(' '));
        for (const question of [signQuestion, useQuestion]) {
          expect(question.pieces.length, question.id).toBeGreaterThanOrEqual(2);
          expect(isOrderCorrect(question.shuffled, question.pieces), question.id).toBe(false);
        }
      }
    }
  });

  it('moves the correct option around between lessons', () => {
    const positions = concepts.map((concept) => {
      const [choice] = buildLessonQuiz(concept, COURSE_MODULES, prompts);
      return choice.kind === 'choice' ? choice.correctIndex : -1;
    });
    expect(new Set(positions)).toEqual(new Set([0, 1, 2, 3]));
  });

  it('changes the sentence or the shuffle on another attempt', () => {
    const concept = concepts[3];
    expect(buildLessonQuiz(concept, COURSE_MODULES, prompts, 0)).toEqual(buildLessonQuiz(concept, COURSE_MODULES, prompts, 0));
    const attempts = [0, 1, 2, 3].map((attempt) => JSON.stringify(buildLessonQuiz(concept, COURSE_MODULES, prompts, attempt)));
    expect(new Set(attempts).size).toBeGreaterThan(1);
  });

  it('shows every lesson chart in the choice question without leaking the name', () => {
    for (const concept of concepts) {
      const diagram = maskedLessonDiagram(concept);
      expect(diagram, concept.id).toBeDefined();
      const text = [...(diagram?.annotations.map((annotation) => annotation.label) ?? []), diagram?.caption ?? ''].join(' | ').toLowerCase();
      for (const answer of concept.quizAnswers) expect(text.includes(answer.toLowerCase()), `${concept.id}: ${answer}`).toBe(false);
    }
  });

  it('keeps every lesson summary readable after masking the name', () => {
    for (const concept of concepts) {
      const masked = maskLessonName(concept.summary, concept);
      expect(masked.split('___').length - 1, concept.id).toBeLessThanOrEqual(3);
    }
  });

  it.each([
    ['vi', concepts],
    ['en', translateCourseData(concepts, COURSE_EN)],
  ])('gives every lesson a unique name so each option maps to one lesson (%s)', (_, lessons) => {
    const names = lessons.map((concept) => concept.name.toLowerCase());
    expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
  });

  it('never shows a name of the lesson in the choice prompt', () => {
    for (const concept of concepts) {
      const [choice] = buildLessonQuiz(concept, COURSE_MODULES, prompts);
      for (const answer of concept.quizAnswers) {
        const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu');
        expect(pattern.test(choice.prompt), `${concept.id}: ${answer}`).toBe(false);
      }
    }
  });

  it('masks whole words only', () => {
    const concept = { ...concepts[0], name: 'LL', short: undefined, summary: 'LL nằm dưới pullback.' };
    expect(maskLessonName(concept.summary, concept)).toBe('___ nằm dưới pullback.');
  });

  it('hides the lesson name inside the summary', () => {
    const concept = { ...concepts[0], name: 'Order Block', short: 'OB', summary: 'Order Block (OB) là vùng nến cuối.' };
    expect(maskLessonName(concept.summary, concept)).not.toMatch(/Order Block|OB/);
  });
});

describe('answer checks', () => {
  it('splits sentences into at most 7 pieces without losing words', () => {
    const sentence = 'Giá thủng đáy vùng (đáy SC) rồi đóng cửa quay lại trong vùng sau đó tăng mạnh.';
    const pieces = splitIntoPieces(sentence);
    expect(pieces.length).toBeLessThanOrEqual(7);
    expect(pieces.join(' ')).toBe(sentence);
  });

  it('treats identical pieces in any position as correct', () => {
    const pieces = ['giá', 'lên', 'giá'];
    expect(isOrderCorrect([2, 1, 0], pieces)).toBe(true);
    expect(isOrderCorrect([1, 0, 2], pieces)).toBe(false);
    expect(isOrderCorrect([0, 1], pieces)).toBe(false);
  });

  it('never returns the identity order', () => {
    for (let seed = 0; seed < 20; seed += 1) {
      const order = shuffledOrder(3, () => (seed % 2 ? 0.999 : 0));
      expect(order.every((value, index) => value === index)).toBe(false);
    }
  });
});
