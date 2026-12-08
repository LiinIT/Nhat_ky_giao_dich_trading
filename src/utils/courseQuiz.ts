import type { Concept, CourseModule } from '../types/course';

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  answerIndex: number;
}

export interface QuizPrompts {
  whichLesson: (maskedSummary: string) => string;
  whichSign: (lessonName: string) => string;
  whichUse: (lessonName: string) => string;
}

const OPTION_COUNT = 4;
const MASK = '___';
const MIN_TOKEN_LENGTH = 2;

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Che tên bài trong phần tóm tắt để câu hỏi không lộ đáp án. */
export function maskLessonName(summary: string, concept: Concept): string {
  const tokens = [concept.name, concept.short ?? '', ...concept.name.split(/\s+[—–/&]\s+|[()]/), ...(concept.short ?? '').split(/\s+[·/]\s+/)]
    .map((token) => token.trim())
    .filter((token) => token.length >= MIN_TOKEN_LENGTH)
    .sort((a, b) => b.length - a.length);
  return tokens.reduce((text, token) => text.replace(new RegExp(escapeRegExp(token), 'gi'), MASK), summary);
}

function buildQuestion(id: string, prompt: string, answer: string, distractors: string[], random: () => number): QuizQuestion | null {
  const uniqueDistractors = [...new Set(distractors.filter((option) => option !== answer))];
  if (uniqueDistractors.length < OPTION_COUNT - 1) return null;
  const options = shuffle([answer, ...shuffle(uniqueDistractors, random).slice(0, OPTION_COUNT - 1)], random);
  return { id, prompt, options, answerIndex: options.indexOf(answer) };
}

/** Bài tập sinh từ nội dung bài: đoán tên bài từ tóm tắt, chọn đúng dấu hiệu nhận diện và cách sử dụng. */
export function buildLessonQuiz(concept: Concept, modules: CourseModule[], prompts: QuizPrompts, attempt = 0): QuizQuestion[] {
  const random = seededRandom(hashSeed(`${concept.id}:${attempt}`));
  const ownModule = modules.find((module) => module.concepts.some((item) => item.id === concept.id));
  const allConcepts = modules.flatMap((module) => module.concepts);
  const sameModuleNames = (ownModule?.concepts ?? []).filter((item) => item.id !== concept.id).map((item) => item.name);
  const nameDistractors = sameModuleNames.length >= OPTION_COUNT - 1 ? sameModuleNames : allConcepts.filter((item) => item.id !== concept.id).map((item) => item.name);
  const otherConcepts = allConcepts.filter((item) => !ownModule?.concepts.includes(item));
  const mentionsLesson = (text: string) => maskLessonName(text, concept) !== text;
  const otherModuleSigns = otherConcepts.flatMap((item) => item.identify).filter((text) => !mentionsLesson(text));
  const otherModuleUses = otherConcepts.flatMap((item) => item.use).filter((text) => !mentionsLesson(text));
  const sign = concept.identify[Math.floor(random() * concept.identify.length)];
  const use = concept.use[Math.floor(random() * concept.use.length)];

  return [
    buildQuestion(`${concept.id}-name`, prompts.whichLesson(maskLessonName(concept.summary, concept)), concept.name, nameDistractors, random),
    sign ? buildQuestion(`${concept.id}-sign`, prompts.whichSign(concept.name), sign, otherModuleSigns, random) : null,
    use ? buildQuestion(`${concept.id}-use`, prompts.whichUse(concept.name), use, otherModuleUses, random) : null,
  ].filter((question): question is QuizQuestion => question !== null);
}
