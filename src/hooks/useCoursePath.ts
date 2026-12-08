import { useMemo } from 'react';
import type { CourseModule } from '../types/course';
import { lessonOrder, lessonStatuses, nextLessonId, previousLessonId, withFullPass, withModuleStartsOpen, type LessonStatus } from '../utils/courseLock';
import { useCourseFullPass } from './useCourseFullPass';
import { useCourseProgress } from './useCourseProgress';

/** Lộ trình học tuần tự: trạng thái từng bài + bài trước/sau, dựa trên tiến độ lưu trên server. */
export function useCoursePath(modules: CourseModule[]) {
  const progress = useCourseProgress();
  const fullPass = useCourseFullPass();
  const { completedIds, passedQuizIds } = progress;
  const order = useMemo(() => lessonOrder(modules), [modules]);
  const statuses = useMemo(
    () => withModuleStartsOpen(lessonStatuses(order, { completedIds, passedQuizIds }), modules, completedIds),
    [order, modules, completedIds, passedQuizIds],
  );

  const unlockedIds = useMemo(() => (fullPass.hasFullPass ? new Set(order) : completedIds), [fullPass.hasFullPass, order, completedIds]);

  return {
    ...progress,
    ...fullPass,
    /** Bài coi như đã học để mở mô hình kết hợp (full pass mở tất cả). */
    unlockedIds,
    statusOf: (conceptId: string): LessonStatus => {
      const status = statuses.get(conceptId) ?? 'locked';
      return fullPass.hasFullPass ? withFullPass(status) : status;
    },
    previousOf: (conceptId: string) => previousLessonId(order, conceptId),
    nextOf: (conceptId: string) => nextLessonId(order, conceptId),
  };
}
