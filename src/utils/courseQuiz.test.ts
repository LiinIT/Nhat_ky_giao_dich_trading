import { describe, expect, it } from 'vitest';
import { COURSE_MODULES } from '../constants/course';
import { translateCourseData } from '../i18n/localizeCourse';
import { COURSE_EN } from '../i18n/locales/en/course';
import { allowedTypos, buildLessonQuiz, editDistance, isOrderCorrect, isTypedAnswerCorrect, maskLessonName, maskedLessonDiagram, normalizeAnswer, shuffledOrder, splitIntoPieces } from './courseQuiz';

const prompts = { typeLesson: (summary: string) => `Q1 ${summary}`, orderSign: (name: string) => `Q2 ${name}`, orderUse: (name: string) => `Q3 ${name}` };
const concepts = COURSE_MODULES.flatMap((module) => module.concepts);

describe('buildLessonQuiz', () => {
  it('builds a typing question and 2 word-order questions for every lesson', () => {
    for (const concept of concepts) {
      const quiz = buildLessonQuiz(concept, prompts);
      expect(quiz.map((question) => question.kind), concept.id).toEqual(['type', 'order', 'order']);
      const [typeQuestion, signQuestion, useQuestion] = quiz;
      if (typeQuestion.kind !== 'type' || signQuestion.kind !== 'order' || useQuestion.kind !== 'order') throw new Error('kind');
      expect(isTypedAnswerCorrect(concept.name, typeQuestion.answers), concept.id).toBe(true);
      expect(typeQuestion.hint.firstLetter, `${concept.id} hint`).toBe(concept.quizAnswers[0].charAt(0));
      expect(typeQuestion.hint.length, `${concept.id} hint`).toBe(normalizeAnswer(concept.quizAnswers[0]).length);
      expect(concept.identify).toContain(signQuestion.pieces.join(' '));
      expect(concept.use).toContain(useQuestion.pieces.join(' '));
      for (const question of [signQuestion, useQuestion]) {
        expect(question.pieces.length, question.id).toBeGreaterThanOrEqual(2);
        expect(isOrderCorrect(question.shuffled, question.pieces), question.id).toBe(false);
      }
    }
  });

  it('changes the sentence or the shuffle on another attempt', () => {
    const concept = concepts[3];
    expect(buildLessonQuiz(concept, prompts, 0)).toEqual(buildLessonQuiz(concept, prompts, 0));
    const attempts = [0, 1, 2, 3].map((attempt) => JSON.stringify(buildLessonQuiz(concept, prompts, attempt)));
    expect(new Set(attempts).size).toBeGreaterThan(1);
  });

  it('shows every lesson chart in the typing question without leaking the name', () => {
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
  ])('maps every typed answer, typos included, to exactly one lesson (%s)', (_, lessons) => {
    const entries = lessons.flatMap((concept) => concept.quizAnswers.map((answer) => ({ id: concept.id, answer, key: normalizeAnswer(answer) })));
    for (const entry of entries) expect(entry.key.length, `${entry.id}: ${entry.answer}`).toBeGreaterThan(0);
    for (const [index, first] of entries.entries()) {
      for (const second of entries.slice(index + 1)) {
        if (first.id === second.id) continue;
        const distance = editDistance(first.key, second.key);
        const isConfusable = distance <= Math.max(allowedTypos(first.key), allowedTypos(second.key));
        expect(isConfusable, `${first.answer} (${first.id}) ~ ${second.answer} (${second.id})`).toBe(false);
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
  it('accepts typed answers without accents, case or extra spaces', () => {
    const answers = ['OB — Order Block', 'Order Block', 'OB'];
    expect(isTypedAnswerCorrect('  order   block ', answers)).toBe(true);
    expect(isTypedAnswerCorrect('ob', answers)).toBe(true);
    expect(isTypedAnswerCorrect('nen nhat', ['Nến Nhật'])).toBe(true);
    expect(isTypedAnswerCorrect('fvg', answers)).toBe(false);
    expect(isTypedAnswerCorrect('   ', answers)).toBe(false);
    expect(isTypedAnswerCorrect('ORDERBLOCK', answers)).toBe(true);
    expect(isTypedAnswerCorrect('Order-Block', answers)).toBe(true);
    expect(isTypedAnswerCorrect('ınducement', ['Inducement'])).toBe(true);
    expect(isTypedAnswerCorrect('Pinbar', ['Nến rút râu', 'Pin bar'])).toBe(true);
    expect(isTypedAnswerCorrect('engufing', ['Nến nhấn chìm', 'Engulfing'])).toBe(true);
    expect(isTypedAnswerCorrect('kil zone', ['Kill Zone'])).toBe(true);
    expect(isTypedAnswerCorrect('BOS', ['CHoCH'])).toBe(false);
    expect(isTypedAnswerCorrect('Pha E', ['Pha B'])).toBe(false);
  });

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
