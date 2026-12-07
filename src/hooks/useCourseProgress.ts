import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { log } from '../lib/logger';
import { fetchLearnedConceptIds, markConceptsLearned, unmarkConceptLearned } from '../services/courseProgressService';
import { useCurrentUser } from './authContext';

const PROGRESS_KEY = ['course-progress'];
const EMPTY: string[] = [];

function legacyStorageKey(userId: string): string {
  return `course-progress:${userId}`;
}

function readLegacyProgress(storageKey: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function useMigrateLegacyProgress(userId: string, serverIds: string[] | undefined) {
  const queryClient = useQueryClient();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!serverIds || hasRun.current) return;
    hasRun.current = true;
    const storageKey = legacyStorageKey(userId);
    const missing = readLegacyProgress(storageKey).filter((id) => !serverIds.includes(id));
    if (!missing.length) {
      localStorage.removeItem(storageKey);
      return;
    }
    log.i(`[course] migrate local progress to server count=${missing.length}`);
    markConceptsLearned(missing)
      .then(() => {
        localStorage.removeItem(storageKey);
        return queryClient.invalidateQueries({ queryKey: PROGRESS_KEY });
      })
      .catch((error) => log.e('[course] migrate local progress failed', error));
  }, [userId, serverIds, queryClient]);
}

export function useCourseProgress() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const progressQuery = useQuery({ queryKey: PROGRESS_KEY, queryFn: fetchLearnedConceptIds });
  useMigrateLegacyProgress(user.id, progressQuery.data);

  const toggleMutation = useMutation({
    mutationFn: ({ conceptId, isLearned }: { conceptId: string; isLearned: boolean }) =>
      isLearned ? markConceptsLearned([conceptId]) : unmarkConceptLearned(conceptId),
    onMutate: async ({ conceptId, isLearned }) => {
      await queryClient.cancelQueries({ queryKey: PROGRESS_KEY });
      const previous = queryClient.getQueryData<string[]>(PROGRESS_KEY);
      queryClient.setQueryData<string[]>(PROGRESS_KEY, (current = []) =>
        isLearned ? [...current, conceptId] : current.filter((id) => id !== conceptId),
      );
      return { previous };
    },
    onError: (error, { conceptId }, context) => {
      log.e(`[course] toggle learned failed id=${conceptId}`, error);
      queryClient.setQueryData(PROGRESS_KEY, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: PROGRESS_KEY }),
  });

  const learnedIds = progressQuery.data ?? EMPTY;

  const toggleLearned = (conceptId: string) => {
    const isLearned = !learnedIds.includes(conceptId);
    log.d(`[course] toggle learned id=${conceptId} learned=${isLearned}`);
    toggleMutation.mutate({ conceptId, isLearned });
  };

  return { learnedIds, toggleLearned, hasSyncError: progressQuery.isError || toggleMutation.isError };
}
