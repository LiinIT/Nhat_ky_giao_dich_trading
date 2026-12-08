import { useEffect, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { log } from '../lib/logger';
import { fetchLessonSteps, saveLessonSteps, type LessonStep } from '../services/courseLessonService';
import { useCurrentUser } from './authContext';

const PROGRESS_KEY = ['course-lessons'];
const EMPTY: LessonStep[] = [];

/** Tiến độ cũ chỉ lưu "đã hiểu" trong trình duyệt; lộ trình mới bắt đầu lại nên xoá đi cho gọn. */
function clearLegacyProgress(userId: string) {
  try {
    localStorage.removeItem(`course-progress:${userId}`);
  } catch {
    log.w('[course] localStorage unavailable, skip legacy cleanup');
  }
}

export function useCourseProgress() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const stepsQuery = useQuery({ queryKey: PROGRESS_KEY, queryFn: fetchLessonSteps });

  useEffect(() => clearLegacyProgress(user.id), [user.id]);

  const stepMutation = useMutation({
    mutationFn: saveLessonSteps,
    onMutate: async (newSteps) => {
      await queryClient.cancelQueries({ queryKey: PROGRESS_KEY });
      const previous = queryClient.getQueryData<LessonStep[]>(PROGRESS_KEY);
      queryClient.setQueryData<LessonStep[]>(PROGRESS_KEY, (current = []) => [...current, ...newSteps]);
      return { previous };
    },
    onError: (error, newSteps, context) => {
      log.e(`[course] save steps failed ids=${newSteps.map((step) => step.conceptId).join(',')}`, error);
      queryClient.setQueryData(PROGRESS_KEY, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: PROGRESS_KEY }),
  });

  const steps = stepsQuery.data ?? EMPTY;
  const completedIds = useMemo(() => new Set(steps.filter((step) => step.kind === 'completed').map((step) => step.conceptId)), [steps]);
  const passedQuizIds = useMemo(() => new Set(steps.filter((step) => step.kind === 'quiz').map((step) => step.conceptId)), [steps]);

  /** Làm đúng bài tập = hoàn thành bài; lưu cả 2 mốc để bài kế tiếp mở ngay. */
  const finishLesson = (conceptId: string) => {
    log.i(`[course] finish lesson id=${conceptId}`);
    stepMutation.mutate([
      { conceptId, kind: 'completed' },
      { conceptId, kind: 'quiz' },
    ]);
  };

  return {
    completedIds,
    passedQuizIds,
    isLoading: stepsQuery.isLoading,
    hasSyncError: stepsQuery.isError || stepMutation.isError,
    finishLesson,
  };
}
