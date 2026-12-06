import { createContext, useContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';

interface AuthState {
  session: Session | null;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthState>({ session: null, isLoading: true });

export function useAuth(): AuthState {
  return useContext(AuthContext);
}

export function useCurrentUser(): User {
  const { session } = useAuth();
  if (!session) throw new Error('useCurrentUser must be used inside a protected route');
  return session.user;
}
