import { createClient } from '@supabase/supabase-js';

export function createAdminClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, key, { auth: { persistSession: false } });
}

export const log = {
  i: (message) => console.info(`${new Date().toISOString()} INFO ${message}`),
  w: (message, error) => console.warn(`${new Date().toISOString()} WARN ${message}`, error?.message ?? ''),
  e: (message, error) => console.error(`${new Date().toISOString()} ERROR ${message}`, error),
};
