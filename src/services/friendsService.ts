import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type { FriendshipRow, PersonResult, SharedTrade } from '../types/friends';

export async function searchPeople(query: string): Promise<PersonResult[]> {
  const { data, error } = await supabase.rpc('search_people', { p_query: query });
  if (error) throw error;
  return (data ?? []) as PersonResult[];
}

export async function fetchMyFriendships(): Promise<FriendshipRow[]> {
  const { data, error } = await supabase.rpc('my_friendships');
  if (error) throw error;
  return (data ?? []) as FriendshipRow[];
}

export async function sendFriendRequest(targetId: string): Promise<void> {
  log.i('[friendsService] sendFriendRequest');
  const { error } = await supabase.rpc('send_friend_request', { p_target: targetId });
  if (error) throw error;
}

export async function respondFriendRequest(friendshipId: string, accept: boolean): Promise<void> {
  log.i(`[friendsService] respondFriendRequest accept=${accept}`);
  const { error } = await supabase.rpc('respond_friend_request', { p_friendship: friendshipId, p_accept: accept });
  if (error) throw error;
}

export async function removeFriendship(otherId: string): Promise<void> {
  log.i('[friendsService] removeFriendship');
  const { error } = await supabase.rpc('remove_friendship', { p_other: otherId });
  if (error) throw error;
}

export async function blockPerson(otherId: string): Promise<void> {
  log.i('[friendsService] blockPerson');
  const { error } = await supabase.rpc('block_person', { p_other: otherId });
  if (error) throw error;
}

export async function fetchSharedTrades(ownerIds: string[], from: string | null, limit = 500): Promise<SharedTrade[]> {
  if (!ownerIds.length) return [];
  const { data, error } = await supabase.rpc('shared_trades', { p_owners: ownerIds, p_from: from, p_limit: limit });
  if (error) throw error;
  return (data ?? []) as SharedTrade[];
}
