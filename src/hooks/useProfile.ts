import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchProfile, updateProfile } from '../services/profileService';
import { DEFAULT_OPTIONS } from '../constants/options';
import { useCurrentUser } from './authContext';
import { log } from '../lib/logger';
import type { OptionLists, ProfileSettings, RiskLimits } from '../types/profile';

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

export function useAddOption() {
  const { data: profile } = useProfile();
  const options = useOptionLists();
  const updateProfile = useUpdateProfile();

  return (key: keyof OptionLists, value: string) => {
    if (options[key].includes(value)) return;
    log.i(`[useAddOption] add ${key}=${value}`);
    const settings = profile?.settings ?? {};
    updateProfile.mutate({ settings: { ...settings, options: { ...settings.options, [key]: [...options[key], value] } } });
  };
}

export function useRiskLimits(): Partial<RiskLimits> {
  const { data } = useProfile();
  return data?.settings.riskLimits ?? {};
}
