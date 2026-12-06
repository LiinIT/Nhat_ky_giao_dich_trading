import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchLatestNewsRefresh, fetchNews, fetchNewsReviews, requestNewsRefresh, saveNewsReview } from '../services/newsService';
import { log } from '../lib/logger';
import type { NewsReviewInput } from '../types/news';

const NEWS_KEY = ['news'];
const NEWS_REVIEWS_KEY = ['news-reviews'];
const NEWS_REFRESH_REQUEST_KEY = ['news-refresh-request'];
const REFRESH_POLL_MS = 5_000;
export const STALE_REFRESH_MS = 5 * 60_000;
const NEWS_REFRESH_MS = 5 * 60_000;

export function useNews() {
  return useQuery({ queryKey: NEWS_KEY, queryFn: fetchNews, refetchInterval: NEWS_REFRESH_MS });
}

export function useNewsReviews() {
  return useQuery({ queryKey: NEWS_REVIEWS_KEY, queryFn: fetchNewsReviews });
}

export function useSaveNewsReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewsReviewInput) => saveNewsReview(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NEWS_REVIEWS_KEY }),
    onError: (error) => log.e('[useSaveNewsReview] failed', error),
  });
}


function isActive(status: string | undefined, createdAt: string | undefined): boolean {
  if (status !== 'pending' && status !== 'running') return false;
  return Date.now() - new Date(createdAt ?? 0).getTime() < STALE_REFRESH_MS;
}

export function useLatestNewsRefresh() {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: NEWS_REFRESH_REQUEST_KEY,
    queryFn: async () => {
      const latest = await fetchLatestNewsRefresh();
      if (latest?.status === 'done') queryClient.invalidateQueries({ queryKey: NEWS_KEY });
      return latest;
    },
    refetchInterval: (query) => (isActive(query.state.data?.status, query.state.data?.created_at) ? REFRESH_POLL_MS : false),
  });
}

export function useRequestNewsRefresh() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await queryClient.invalidateQueries({ queryKey: NEWS_KEY });
      await requestNewsRefresh();
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: NEWS_REFRESH_REQUEST_KEY }),
    onError: (error) => log.w('[useRequestNewsRefresh] failed', error),
  });
}

export function isRefreshActive(request: { status: string; created_at: string } | null | undefined): boolean {
  return isActive(request?.status, request?.created_at);
}
