import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';
import type { AccessStatus, ActiveSession, AdminUser, Ban, BanInput, SecurityEvent, SignInLog } from '../types/security';

const HISTORY_LIMIT = 200;
const EVENTS_LIMIT = 300;
const SIGN_IN_LIMIT = 300;

export async function checkAccess(): Promise<AccessStatus> {
  const { data, error } = await supabase.rpc('check_access');
  if (error) throw error;
  return data as AccessStatus;
}

export async function reportFailedLogin(email: string): Promise<void> {
  const { error } = await supabase.rpc('report_failed_login', { p_email: email });
  if (error) log.w('[securityService] reportFailedLogin failed', error);
}

export async function fetchBans(): Promise<Ban[]> {
  const { data, error } = await supabase.from('bans').select('*').order('created_at', { ascending: false }).limit(HISTORY_LIMIT);
  if (error) throw error;
  return data as Ban[];
}

export async function fetchSecurityEvents(): Promise<SecurityEvent[]> {
  const { data, error } = await supabase
    .from('security_events')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(EVENTS_LIMIT);
  if (error) throw error;
  return data as SecurityEvent[];
}

export async function fetchSignInLogs(): Promise<SignInLog[]> {
  const { data, error } = await supabase.from('sign_in_logs').select('*').order('created_at', { ascending: false }).limit(SIGN_IN_LIMIT);
  if (error) throw error;
  return data as SignInLog[];
}

export async function fetchActiveSessions(): Promise<ActiveSession[]> {
  const { data, error } = await supabase.rpc('admin_active_sessions');
  if (error) throw error;
  return data as ActiveSession[];
}

export async function banTarget(input: BanInput): Promise<void> {
  log.i(`[securityService] ban ${input.targetType}`);
  const { error } = await supabase.rpc('admin_ban', {
    p_target_type: input.targetType,
    p_ip: input.ip,
    p_email: input.email,
    p_reason: input.reason,
    p_hours: input.hours,
  });
  if (error) throw error;
}

export async function unbanTarget(banId: string, reason: string): Promise<void> {
  log.i(`[securityService] unban id=${banId}`);
  const { error } = await supabase.rpc('admin_unban', { p_ban_id: banId, p_reason: reason });
  if (error) throw error;
}

export async function searchUsers(query: string): Promise<AdminUser[]> {
  const { data, error } = await supabase.rpc('admin_search_users', { p_query: query || null });
  if (error) throw error;
  return data as AdminUser[];
}

export function isAccessBlockedError(error: unknown): boolean {
  return error instanceof Error && error.message.startsWith('Truy cập bị chặn');
}
