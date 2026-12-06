import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createReview,
  createRule,
  deleteReview,
  deleteRule,
  fetchReviews,
  fetchRules,
} from '../services/journalService';
import { log } from '../lib/logger';
import type { TradingReviewInput } from '../types/journal';

const RULES_KEY = ['trading-rules'];
const REVIEWS_KEY = ['trading-reviews'];

export function useRules() {
  return useQuery({ queryKey: RULES_KEY, queryFn: fetchRules });
}

export function useReviews() {
  return useQuery({ queryKey: REVIEWS_KEY, queryFn: fetchReviews });
}

export function useCreateRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ content, sortOrder }: { content: string; sortOrder: number }) =>
      createRule(content, sortOrder),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RULES_KEY }),
    onError: (error) => log.e('[useCreateRule] failed', error),
  });
}

export function useDeleteRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: RULES_KEY }),
    onError: (error) => log.e('[useDeleteRule] failed', error),
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TradingReviewInput) => createReview(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: REVIEWS_KEY }),
    onError: (error) => log.e('[useCreateReview] failed', error),
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteReview,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: REVIEWS_KEY }),
    onError: (error) => log.e('[useDeleteReview] failed', error),
  });
}
