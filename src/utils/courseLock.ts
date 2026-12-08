import type { Combo, CourseModule } from '../types/course';

/** done: đã hoàn thành · open: đang học · quiz: phải làm quiz ôn bài trước · locked: chưa tới lượt */
export type LessonStatus = 'done' | 'open' | 'quiz' | 'locked';

export interface CourseProgressState {
  completedIds: ReadonlySet<string>;
  passedQuizIds: ReadonlySet<string>;
}

export function lessonOrder(modules: CourseModule[]): string[] {
  return modules.flatMap((module) => module.concepts.map((concept) => concept.id));
}

/** Học tuần tự: bài i mở khi mọi bài trước đã hoàn thành và quiz ôn bài i-1 đã làm đúng. */
export function lessonStatuses(order: string[], { completedIds, passedQuizIds }: CourseProgressState): Map<string, LessonStatus> {
  const statuses = new Map<string, LessonStatus>();
  let isReachable = true;
  order.forEach((conceptId, index) => {
    const previousId = index > 0 ? order[index - 1] : null;
    let status: LessonStatus;
    if (!isReachable) status = 'locked';
    else if (previousId && !passedQuizIds.has(previousId)) status = 'quiz';
    else status = completedIds.has(conceptId) ? 'done' : 'open';
    statuses.set(conceptId, status);
    isReachable = status === 'done';
  });
  return statuses;
}

/** Bài đầu tiên của mỗi module luôn mở để học thử; các bài sau vẫn theo lộ trình. */
export function withModuleStartsOpen(statuses: Map<string, LessonStatus>, modules: CourseModule[], completedIds: ReadonlySet<string>): Map<string, LessonStatus> {
  const result = new Map(statuses);
  for (const module of modules) {
    const firstId = module.concepts[0]?.id;
    if (!firstId || result.get(firstId) === 'done' || result.get(firstId) === 'open') continue;
    result.set(firstId, completedIds.has(firstId) ? 'done' : 'open');
  }
  return result;
}

export function previousLessonId(order: string[], conceptId: string): string | null {
  const index = order.indexOf(conceptId);
  return index > 0 ? order[index - 1] : null;
}

export function nextLessonId(order: string[], conceptId: string): string | null {
  const index = order.indexOf(conceptId);
  return index >= 0 && index < order.length - 1 ? order[index + 1] : null;
}

export function missingRequirements(combo: Combo, completedIds: ReadonlySet<string>): string[] {
  return combo.requires.filter((conceptId) => !completedIds.has(conceptId));
}

/** Vị trí trên lộ trình mà combo được mở: chỉ số lớn nhất trong các bài nó cần. */
export function comboUnlockIndex(combo: Combo, order: string[]): number {
  return Math.max(-1, ...combo.requires.map((conceptId) => order.indexOf(conceptId)));
}

/** Combo đã mở lên trước, rồi theo thứ tự sẽ được mở trên lộ trình (giữ thứ tự gốc khi bằng nhau). */
export function sortCombosByUnlock(combos: Combo[], order: string[], completedIds: ReadonlySet<string>): Combo[] {
  return combos
    .map((combo, index) => ({ combo, index, isLocked: missingRequirements(combo, completedIds).length > 0, unlockAt: comboUnlockIndex(combo, order) }))
    .sort((a, b) => Number(a.isLocked) - Number(b.isLocked) || a.unlockAt - b.unlockAt || a.index - b.index)
    .map(({ combo }) => combo);
}

const FULL_PASS_CODE = 'Liin';

export function isFullPassCode(code: string): boolean {
  return code.trim() === FULL_PASS_CODE;
}

/** Full pass: bài đang khoá hoặc chờ bài tập đều được mở; bài đã xong giữ nguyên. */
export function withFullPass(status: LessonStatus): LessonStatus {
  return status === 'done' ? 'done' : 'open';
}
