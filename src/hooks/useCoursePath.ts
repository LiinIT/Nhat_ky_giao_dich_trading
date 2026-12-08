import { useMemo } from 'react';
import type { CourseModule } from '../types/course';
import { lessonOrder, lessonStatuses, nextLessonId, previousLessonId, type LessonStatus } from '../utils/courseLock';
import { useCourseProgress } from './useCourseProgress';

/** Lộ trình học tuần tự: trạng thái từng bài + bài trước/sau, dựa trên tiến độ lưu trên server. */
export function useCoursePath(modules: CourseModule[]) {
  const progress = useCourseProgress();
  const { completedIds, passedQuizIds } = progress;
  const order = useMemo(() => lessonOrder(modules), [modules]);
  const statuses = useMemo(() => lessonStatuses(order, { completedIds, passedQuizIds }), [order, completedIds, passedQuizIds]);

  return {
    ...progress,
    statusOf: (conceptId: string): LessonStatus => statuses.get(conceptId) ?? 'locked',
    previousOf: (conceptId: string) => previousLessonId(order, conceptId),
    nextOf: (conceptId: string) => nextLessonId(order, conceptId),
  };
}
