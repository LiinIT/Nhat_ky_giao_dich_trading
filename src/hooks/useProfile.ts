import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProfile, updateProfile } from '../services/profileService';
import { DEFAULT_OPTIONS } from '../constants/options';
import { useCurrentUser } from './authContext';
import { log } from '../lib/logger';
import type { OptionLists, ProfileSettings } from '../types/profile';

const PROFILE_KEY = ['profile'];

export function useProfile() {
  const user = useCurrentUser();
  return useQuery({ queryKey: PROFILE_KEY, queryFn: () => fetchProfile(user.id) });
}

export function useOptionLists(): OptionLists {
  const { data } = useProfile();
  return useMemo(() => ({ ...DEFAULT_OPTIONS, ...data?.settings.options }), [data]);
}

export function useUpdateProfile() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (changes: { display_name?: string; settings?: ProfileSettings }) =>
      updateProfile(user.id, changes),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PROFILE_KEY }),
    onError: (error) => log.e('[useUpdateProfile] failed', error),
  });
}
