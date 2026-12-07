import { classifyRelease, type ReleaseCategory } from './releaseImpact';

const LESSON_BY_CATEGORY: Record<ReleaseCategory, string | null> = {
  inflation: 'news-cpi',
  employment: 'news-nfp',
  unemployment: 'news-nfp',
  rates: 'news-fomc',
  growth: 'news-tier2',
  other: null,
};

export function newsLessonId(eventTitle: string): string | null {
  return LESSON_BY_CATEGORY[classifyRelease(eventTitle)];
}

export function courseLessonPath(conceptId: string): string {
  return `/course?concept=${encodeURIComponent(conceptId)}`;
}
