import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { log } from '../lib/logger';

export async function getSession(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export function onAuthChange(callback: (session: Session | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session));
  return () => data.subscription.unsubscribe();
}

export async function signInWithPassword(email: string, password: string, captchaToken?: string): Promise<void> {
  log.d(`[authService] signIn email=${email}`);
  const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
  if (error) throw error;
}

export async function signUp(email: string, password: string, displayName: string, captchaToken?: string): Promise<void> {
  log.d(`[authService] signUp email=${email}`);
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      captchaToken,
      emailRedirectTo: window.location.origin + window.location.pathname,
    },
  });
  if (error) throw error;
}

export async function resendSignupEmail(email: string): Promise<void> {
  log.d(`[authService] resendSignupEmail email=${email}`);
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: window.location.origin + window.location.pathname },
  });
  if (error) throw error;
}

export function isEmailNotConfirmedError(error: unknown): boolean {
  return error instanceof Error && /email not confirmed/i.test(error.message);
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}
