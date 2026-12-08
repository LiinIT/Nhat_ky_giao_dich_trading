import type { Concept, Diagram } from '../types/course';
import { normalizeText } from './courseSearch';

/** type: gõ tên bài/thuật ngữ · order: ghép các cụm từ thành câu đúng. */
export type QuizQuestion =
  | { id: string; kind: 'type'; prompt: string; answers: string[]; hint: { firstLetter: string; length: number }; diagram?: Diagram }
  | { id: string; kind: 'order'; prompt: string; pieces: string[]; shuffled: number[] };

export interface QuizPrompts {
  typeLesson: (maskedSummary: string) => string;
  orderSign: (lessonName: string) => string;
  orderUse: (lessonName: string) => string;
}

const MASK = '___';
const MIN_TOKEN_LENGTH = 2;
const MAX_PIECES = 7;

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

/** Bỏ dấu, hoa/thường, khoảng trắng và ký tự đặc biệt: "Kill Zone" = "killzone" = "KILL-ZONE". */
export function normalizeAnswer(text: string): string {
  return normalizeText(text).replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '');
}

const TYPO_FREE_LENGTH = 7;
const ONE_TYPO_MAX_LENGTH = 8;

/** Số lỗi gõ cho phép theo độ dài đáp án: tên ngắn (BOS, Pha B) phải đúng hẳn để không nhầm sang bài khác. */
export function allowedTypos(normalizedAnswer: string): number {
  if (normalizedAnswer.length < TYPO_FREE_LENGTH) return 0;
  return normalizedAnswer.length <= ONE_TYPO_MAX_LENGTH ? 1 : 2;
}

/** Khoảng cách Levenshtein: số lần thêm/xoá/thay một ký tự để biến a thành b. */
export function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let row = 1; row <= a.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= b.length; column += 1) {
      const substitution = previous[column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1);
      current.push(Math.min(previous[column] + 1, current[column - 1] + 1, substitution));
    }
    previous = current;
  }
  return previous[b.length];
}

/** Đúng khi khớp một đáp án sau khi chuẩn hoá, cho phép gõ sai 1–2 ký tự với tên dài. */
export function isTypedAnswerCorrect(input: string, answers: string[]): boolean {
  const typed = normalizeAnswer(input);
  if (typed.length === 0) return false;
  return answers.some((answer) => {
    const expected = normalizeAnswer(answer);
    return expected === typed || editDistance(expected, typed) <= allowedTypos(expected);
  });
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

/** 3 câu sinh từ nội dung bài: gõ tên bài từ mô tả, ghép câu dấu hiệu nhận diện, ghép câu cách sử dụng. */
export function buildLessonQuiz(concept: Concept, prompts: QuizPrompts, attempt = 0): QuizQuestion[] {
  const random = seededRandom(hashSeed(`${concept.id}:${attempt}`));
  const answers = [...new Set([...concept.quizAnswers, concept.name])];
  const hintAnswer = answers[0];
  const typeQuestion: QuizQuestion = {
    id: `${concept.id}-type`,
    kind: 'type',
    prompt: prompts.typeLesson(maskLessonName(concept.summary, concept)),
    answers,
    hint: { firstLetter: hintAnswer.charAt(0), length: normalizeAnswer(hintAnswer).length },
    diagram: maskedLessonDiagram(concept),
  };
  return [
    typeQuestion,
    orderQuestion(`${concept.id}-sign`, prompts.orderSign(concept.name), concept.identify, random),
    orderQuestion(`${concept.id}-use`, prompts.orderUse(concept.name), concept.use, random),
  ].filter((question): question is QuizQuestion => question !== null);
}
