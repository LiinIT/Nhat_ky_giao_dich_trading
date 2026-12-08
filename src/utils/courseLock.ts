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
