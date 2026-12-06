import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type { Profile, ProfileSettings } from '../types/profile';

export interface ProfileChanges {
  display_name?: string;
  settings?: ProfileSettings;
  username?: string | null;
  is_discoverable?: boolean;
  share_with_friends?: boolean;
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  log.d(`[profileService] fetchProfile id=${userId}`);
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function updateProfile(
  userId: string,
  changes: ProfileChanges,
): Promise<void> {
  log.d(`[profileService] updateProfile id=${userId}`);
  const { error } = await supabase.from('profiles').upsert({ id: userId, ...changes });
  if (error) throw error;
}
