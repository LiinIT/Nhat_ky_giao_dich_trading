import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { VENT_PAGE_SIZE } from '../constants/vent';
import { log } from '../lib/logger';
import { addBlockedTerm, createVentPost, deleteBlockedTerm, deleteVentPost, fetchBlockedTerms, fetchVentFeed } from '../services/ventService';
import type { VentBlockedTermInput, VentPostInput } from '../types/vent';

const VENT_FEED_KEY = ['vent-feed'];
const BLOCKED_TERMS_KEY = ['vent-blocked-terms'];

export function useVentFeed(emotion: string | null) {
  return useInfiniteQuery({
    queryKey: [...VENT_FEED_KEY, emotion],
    queryFn: ({ pageParam }) => fetchVentFeed(pageParam, emotion),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => (lastPage.length < VENT_PAGE_SIZE ? undefined : lastPage[lastPage.length - 1].created_at),
  });
}

function useInvalidatingMutation<TArgs>(name: string, queryKey: string[], action: (args: TArgs) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => {
      log.i(`[${name}] success`);
      queryClient.invalidateQueries({ queryKey });
    },
    onError: (error) => log.e(`[${name}] failed`, error),
  });
}

export function useCreateVentPost() {
  return useInvalidatingMutation('useCreateVentPost', VENT_FEED_KEY, (input: VentPostInput) => createVentPost(input));
}

export function useDeleteVentPost() {
  return useInvalidatingMutation('useDeleteVentPost', VENT_FEED_KEY, (id: string) => deleteVentPost(id));
}

export function useBlockedTerms() {
  return useQuery({ queryKey: BLOCKED_TERMS_KEY, queryFn: fetchBlockedTerms });
}

export function useAddBlockedTerm() {
  return useInvalidatingMutation('useAddBlockedTerm', BLOCKED_TERMS_KEY, (input: VentBlockedTermInput) => addBlockedTerm(input));
}

export function useDeleteBlockedTerm() {
  return useInvalidatingMutation('useDeleteBlockedTerm', BLOCKED_TERMS_KEY, (id: string) => deleteBlockedTerm(id));
}
