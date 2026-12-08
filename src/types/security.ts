export interface AccessStatus {
  banned: boolean;
  target_type: 'ip' | 'user' | null;
  reason: string | null;
  expires_at: string | null;
  is_admin: boolean;
}

export interface Ban {
  id: string;
  target_type: 'ip' | 'user';
  ip: string | null;
  user_id: string | null;
  user_email: string | null;
  reason: string;
  source: 'manual' | 'auto';
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
  revoked_at: string | null;
  revoked_by: string | null;
  revoke_reason: string | null;
}

export interface SecurityEvent {
  id: number;
  kind: 'rate_limit' | 'failed_login' | 'auto_ban' | 'blocked_request';
  ip: string | null;
  user_id: string | null;
  detail: Record<string, unknown>;
  created_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  created_at: string;
  last_sign_in_at: string | null;
  banned_until: string | null;
  is_admin: boolean;
}

export interface BanInput {
  targetType: 'ip' | 'user';
  ip: string;
  email: string;
  reason: string;
  hours: number | null;
}

export interface SignInLog {
  id: number;
  session_id: string | null;
  user_id: string;
  email: string | null;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface ActiveSession {
  session_id: string;
  user_id: string;
  email: string | null;
  ip: string | null;
  user_agent: string | null;
  signed_in_at: string;
  last_active_at: string;
}
