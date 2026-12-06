import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchNews, fetchNewsReviews, saveNewsReview } from '../services/newsService';
import { log } from '../lib/logger';
import type { NewsReviewInput } from '../types/news';

const NEWS_KEY = ['news'];
const NEWS_REVIEWS_KEY = ['news-reviews'];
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

