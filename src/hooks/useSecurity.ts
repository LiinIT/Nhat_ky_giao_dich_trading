import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { banTarget, checkAccess, fetchActiveSessions, fetchBans, fetchSecurityEvents, fetchSignInLogs, searchUsers, unbanTarget } from '../services/securityService';
import { log } from '../lib/logger';
import type { BanInput } from '../types/security';

export const ACCESS_KEY = ['access-status'];
const BANS_KEY = ['bans'];
const EVENTS_KEY = ['security-events'];
const ACCESS_POLL_MS = 2 * 60_000;
const SIGN_IN_POLL_MS = 60_000;

export function useAccessStatus() {
  return useQuery({ queryKey: ACCESS_KEY, queryFn: checkAccess, refetchInterval: ACCESS_POLL_MS, retry: false });
}

export function useBans() {
  return useQuery({ queryKey: BANS_KEY, queryFn: fetchBans });
}

export function useSecurityEvents() {
  return useQuery({ queryKey: EVENTS_KEY, queryFn: fetchSecurityEvents });
}

export function useSignInLogs() {
  return useQuery({ queryKey: ['sign-in-logs'], queryFn: fetchSignInLogs, refetchInterval: SIGN_IN_POLL_MS });
}

export function useActiveSessions() {
  return useQuery({ queryKey: ['active-sessions'], queryFn: fetchActiveSessions, refetchInterval: SIGN_IN_POLL_MS });
}

export function useUserSearch(query: string) {
  return useQuery({ queryKey: ['admin-users', query], queryFn: () => searchUsers(query) });
}

export function useBan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: BanInput) => banTarget(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: BANS_KEY }),
    onError: (error) => log.e('[useBan] failed', error),
  });
}

export function useUnban() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ banId, reason }: { banId: string; reason: string }) => unbanTarget(banId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BANS_KEY });
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (error) => log.e('[useUnban] failed', error),
  });
}
