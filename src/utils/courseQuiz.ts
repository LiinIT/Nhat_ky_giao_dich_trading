import type { Concept, CourseModule, Diagram } from '../types/course';

/** choice: chọn đúng tên bài từ hình + mô tả · order: ghép các cụm từ thành câu đúng. */
export type QuizQuestion =
  | { id: string; kind: 'choice'; prompt: string; options: string[]; correctIndex: number; diagram?: Diagram }
  | { id: string; kind: 'order'; prompt: string; pieces: string[]; shuffled: number[] };

export interface QuizPrompts {
  chooseLesson: (maskedSummary: string) => string;
  orderSign: (lessonName: string) => string;
  orderUse: (lessonName: string) => string;
}

const MASK = '___';
const MIN_TOKEN_LENGTH = 2;
const MAX_PIECES = 7;
const CHOICE_COUNT = 4;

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

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Các cách gọi tên bài: tên đầy đủ, viết tắt và từng phần ("OB — Order Block" → OB, Order Block). */
export function lessonNameTokens(concept: Concept): string[] {
  const tokens = [concept.name, concept.short ?? '', ...concept.name.split(/\s+[—–/&]\s+|[():]/), ...(concept.short ?? '').split(/\s+[·/]\s+/)]
    .map((token) => token.trim())
    .filter((token) => token.length >= MIN_TOKEN_LENGTH);
  return [...new Set(tokens)].sort((a, b) => b.length - a.length);
}

/** Mọi cách gọi có thể làm lộ đáp án: tên, tên phụ và các đáp án được chấp nhận. */
function revealingTokens(concept: Concept): string[] {
  const tokens = [...lessonNameTokens(concept), ...concept.quizAnswers].filter((token) => token.length >= MIN_TOKEN_LENGTH);
  return [...new Set(tokens)].sort((a, b) => b.length - a.length);
}

/** Che tên bài trong phần tóm tắt để câu hỏi không lộ đáp án. */
export function maskLessonName(summary: string, concept: Concept): string {
  return revealingTokens(concept).reduce((text, token) => text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(token)}(?![\\p{L}\\p{N}])`, 'giu'), MASK), summary);
}

/** Hình minh hoạ của bài với tên bài trong nhãn, tiêu đề và chú thích đã bị che. */
export function maskedLessonDiagram(concept: Concept): Diagram | undefined {
  const source = concept.slides?.[0] ?? concept.diagram;
  if (!source) return undefined;
  const mask = (text: string) => maskLessonName(text, concept);
  return {
    candles: source.candles,
    unit: source.unit,
    annotations: source.annotations.map((annotation) => ({ ...annotation, label: mask(annotation.label) })),
    caption: source.caption && mask(source.caption),
  };
}

/** Hoán vị ngẫu nhiên, luôn khác thứ tự đúng (nếu có hơn 1 phần tử). */
export function shuffledOrder(count: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  if (count < 2) return order;
  for (let index = count - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  const isIdentity = order.every((value, index) => value === index);
  return isIdentity ? [...order.slice(1), order[0]] : order;
}

/** Chia câu thành tối đa MAX_PIECES cụm từ đều nhau để ghép không quá vụn. */
export function splitIntoPieces(sentence: string): string[] {
  const words = sentence.split(/\s+/).filter(Boolean);
  const pieceCount = Math.min(words.length, MAX_PIECES);
  const pieces: string[] = [];
  let start = 0;
  for (let index = 0; index < pieceCount; index += 1) {
    const end = Math.round(((index + 1) * words.length) / pieceCount);
    pieces.push(words.slice(start, end).join(' '));
    start = end;
  }
  return pieces;
}

export function isOrderCorrect(picked: number[], pieces: string[]): boolean {
  return picked.length === pieces.length && picked.map((index) => pieces[index]).join(' ') === pieces.join(' ');
}

function orderQuestion(id: string, prompt: string, sentences: string[], random: () => number): QuizQuestion | null {
  if (sentences.length === 0) return null;
  const pieces = splitIntoPieces(sentences[Math.floor(random() * sentences.length)]);
  return { id, kind: 'order', prompt, pieces, shuffled: shuffledOrder(pieces.length, random) };
}

/** 3 tên bài khác làm phương án nhiễu: ưu tiên cùng module (dễ nhầm hơn), thiếu thì lấy module khác. */
function pickDistractors(concept: Concept, modules: CourseModule[], random: () => number): string[] {
  const shuffle = (names: string[]) => names.map((name) => ({ name, key: random() })).sort((a, b) => a.key - b.key).map(({ name }) => name);
  const isOther = (other: Concept) => other.id !== concept.id && other.name !== concept.name;
  const sameModule = modules.find((module) => module.concepts.some((item) => item.id === concept.id))?.concepts.filter(isOther) ?? [];
  const otherModules = modules.flatMap((module) => module.concepts).filter((item) => isOther(item) && !sameModule.includes(item));
  return [...shuffle(sameModule.map((item) => item.name)), ...shuffle(otherModules.map((item) => item.name))].slice(0, CHOICE_COUNT - 1);
}

function choiceQuestion(concept: Concept, modules: CourseModule[], prompts: QuizPrompts, random: () => number): QuizQuestion {
  const distractors = pickDistractors(concept, modules, random);
  const correctIndex = Math.floor(random() * (distractors.length + 1));
  const options = [...distractors.slice(0, correctIndex), concept.name, ...distractors.slice(correctIndex)];
  return {
    id: `${concept.id}-choice`,
    kind: 'choice',
    prompt: prompts.chooseLesson(maskLessonName(concept.summary, concept)),
    options,
    correctIndex,
    diagram: maskedLessonDiagram(concept),
  };
}

/** 3 câu sinh từ nội dung bài: chọn tên bài từ hình + mô tả, ghép câu dấu hiệu nhận diện, ghép câu cách sử dụng. */
export function buildLessonQuiz(concept: Concept, modules: CourseModule[], prompts: QuizPrompts, attempt = 0): QuizQuestion[] {
  const random = seededRandom(hashSeed(`${concept.id}:${attempt}`));
  return [
    choiceQuestion(concept, modules, prompts, random),
    orderQuestion(`${concept.id}-sign`, prompts.orderSign(concept.name), concept.identify, random),
    orderQuestion(`${concept.id}-use`, prompts.orderUse(concept.name), concept.use, random),
  ].filter((question): question is QuizQuestion => question !== null);
}
