import { useState } from 'react';
import { log } from '../lib/logger';
import { useCurrentUser } from './authContext';

function readStored(storageKey: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function useCourseProgress() {
  const user = useCurrentUser();
  const storageKey = `course-progress:${user.id}`;
  const [progress, setProgress] = useState(() => ({ storageKey, learnedIds: readStored(storageKey) }));
  if (progress.storageKey !== storageKey) {
    log.d(`[course] user changed, reload progress key=${storageKey}`);
    setProgress({ storageKey, learnedIds: readStored(storageKey) });
  }
  const { learnedIds } = progress;

  const toggleLearned = (conceptId: string) => {
    const next = learnedIds.includes(conceptId) ? learnedIds.filter((id) => id !== conceptId) : [...learnedIds, conceptId];
    setProgress({ storageKey, learnedIds: next });
    log.d(`[course] toggle learned id=${conceptId} total=${next.length}`);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      log.w('[course] localStorage unavailable, progress kept in memory');
    }
  };

  return { learnedIds, toggleLearned };
}
