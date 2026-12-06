import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import { VENT_PAGE_SIZE } from '../constants/vent';
import type { VentBlockedTerm, VentBlockedTermInput, VentPost, VentPostInput } from '../types/vent';

const UNIQUE_VIOLATION = '23505';

export const VENT_RATE_LIMIT_MESSAGE = 'Bạn đăng hơi nhanh. Nghỉ một chút rồi thử lại nhé.';

export async function fetchVentFeed(before: string | null, emotion: string | null): Promise<VentPost[]> {
  log.d(`[ventService] fetchVentFeed before=${before ?? '-'} emotion=${emotion ?? '-'}`);
  const { data, error } = await supabase.rpc('vent_feed', { p_before: before, p_emotion: emotion, p_limit: VENT_PAGE_SIZE });
  if (error) throw error;
  return (data ?? []) as VentPost[];
}

export async function createVentPost(input: VentPostInput): Promise<void> {
  log.i(`[ventService] createVentPost anonymous=${input.is_anonymous} mood=${input.mood}`);
  const { data, error } = await supabase.from('vent_posts').insert(input).select('id');
  if (error) throw error;
  if (!data?.length) throw new Error(VENT_RATE_LIMIT_MESSAGE);
}

export async function deleteVentPost(id: string): Promise<void> {
  log.i('[ventService] deleteVentPost');
  const { error } = await supabase.rpc('delete_vent_post', { p_id: id });
  if (error) throw error;
}

export async function fetchBlockedTerms(): Promise<VentBlockedTerm[]> {
  const { data, error } = await supabase.from('vent_blocked_terms').select('id, term, category, match_accents, created_at').order('category').order('term');
  if (error) throw error;
  return data as VentBlockedTerm[];
}

export async function addBlockedTerm(input: VentBlockedTermInput): Promise<void> {
  log.i(`[ventService] addBlockedTerm category=${input.category}`);
  const { error } = await supabase.from('vent_blocked_terms').insert(input);
  if (error?.code === UNIQUE_VIOLATION) throw new Error('Từ khoá này đã có trong danh sách.');
  if (error) throw error;
}

export async function deleteBlockedTerm(id: string): Promise<void> {
  log.i('[ventService] deleteBlockedTerm');
  const { error } = await supabase.from('vent_blocked_terms').delete().eq('id', id);
  if (error) throw error;
}
