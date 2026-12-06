import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { getSession, onAuthChange } from '../services/authService';
import { queryClient } from '../lib/queryClient';
import { log } from '../lib/logger';
import { AuthContext } from './authContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getSession()
      .then(setSession)
      .catch((error) => log.e('[AuthProvider] getSession failed', error))
      .finally(() => setIsLoading(false));

    return onAuthChange((nextSession) => {
      log.i(`[AuthProvider] auth changed user=${nextSession?.user.id ?? 'none'}`);
      if (!nextSession) queryClient.clear();
      setSession(nextSession);
    });
  }, []);

  return <AuthContext.Provider value={{ session, isLoading }}>{children}</AuthContext.Provider>;
}
