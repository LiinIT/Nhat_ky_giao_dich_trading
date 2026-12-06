import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  blockPerson,
  fetchMyFriendships,
  fetchSharedTrades,
  removeFriendship,
  respondFriendRequest,
  searchPeople,
  sendFriendRequest,
} from '../services/friendsService';
import { log } from '../lib/logger';

const FRIENDSHIPS_KEY = ['friendships'];
const MIN_QUERY_LENGTH = 2;

export function useFriendships() {
  return useQuery({ queryKey: FRIENDSHIPS_KEY, queryFn: fetchMyFriendships });
}

export function usePeopleSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ['people-search', trimmed],
    queryFn: () => searchPeople(trimmed),
    enabled: trimmed.replace(/^@/, '').length >= MIN_QUERY_LENGTH,
    staleTime: 30_000,
  });
}

export function useSharedTrades(ownerIds: string[], from: string | null, limit?: number) {
  return useQuery({
    queryKey: ['shared-trades', [...ownerIds].sort().join(','), from, limit],
    queryFn: () => fetchSharedTrades(ownerIds, from, limit),
    enabled: ownerIds.length > 0,
  });
}

function useFriendMutation<TArgs>(name: string, action: (args: TArgs) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: FRIENDSHIPS_KEY });
      queryClient.invalidateQueries({ queryKey: ['people-search'] });
    },
    onError: (error) => log.e(`[${name}] failed`, error),
  });
}

export function useSendFriendRequest() {
  return useFriendMutation('useSendFriendRequest', (targetId: string) => sendFriendRequest(targetId));
}

export function useRespondFriendRequest() {
  return useFriendMutation('useRespondFriendRequest', ({ id, accept }: { id: string; accept: boolean }) => respondFriendRequest(id, accept));
}

export function useRemoveFriend() {
  return useFriendMutation('useRemoveFriend', (otherId: string) => removeFriendship(otherId));
}

export function useBlockPerson() {
  return useFriendMutation('useBlockPerson', (otherId: string) => blockPerson(otherId));
}
