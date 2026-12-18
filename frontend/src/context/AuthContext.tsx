import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { session, type StoredSession } from '../services/api';
import { authService } from '../services/auth';
import type { AuthResponse, AuthUser } from '../types';
import { useToast } from './ToastContext';

interface AuthState {
  user: AuthUser | null;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const toast = useToast();
  const [user, setUser] = useState<AuthUser | null>(() => session.get()?.user ?? null);

  const persist = useCallback((res: AuthResponse) => {
    const s: StoredSession = { token: res.token, expiresAt: res.expiresAt, user: res.user };
    session.set(s);
    setUser(res.user);
  }, []);

  const login = useCallback(async (email: string, password: string) => persist(await authService.login(email, password)), [persist]);
  const register = useCallback(async (n: string, e: string, p: string) => persist(await authService.register(n, e, p)), [persist]);
  const logout = useCallback(() => { session.clear(); setUser(null); }, []);

  // Interceptor axios menembakkan event ini saat server membalas 401.
  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
      toast.error('Sesi berakhir. Silakan login kembali.');
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, [toast]);

  const value = useMemo<AuthState>(
    () => ({ user, isAdmin: user?.role === 'Admin', login, register, logout }),
    [user, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
