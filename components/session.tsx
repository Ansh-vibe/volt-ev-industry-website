'use client';
import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { UNAUTHORIZED_EVENT } from '@/lib/api';
import type { AuthResponse, SessionUser } from '@/lib/types';

interface Session { user: SessionUser; token: string }
interface SessionContextValue { session: Session | null; ready: boolean; signIn: (auth: AuthResponse) => void; signOut: () => void }
const SessionContext = createContext<SessionContextValue>({ session: null, ready: false, signIn: () => {}, signOut: () => {} });
const KEY = 'evride-session';
let cachedRaw: string | null | undefined;
let cachedSession: Session | null = null;

function getSnapshot(): Session | null {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try { cachedSession = raw ? (JSON.parse(raw) as Session) : null; } catch { cachedSession = null; }
  }
  return cachedSession;
}
function subscribe(onChange: () => void) {
  const onUnauthorized = () => { localStorage.removeItem(KEY); onChange(); };
  window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  window.addEventListener('storage', onChange);
  window.addEventListener('evride:session', onChange);
  return () => {
    window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    window.removeEventListener('storage', onChange);
    window.removeEventListener('evride:session', onChange);
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const signIn = useCallback((auth: AuthResponse) => {
    localStorage.setItem(KEY, JSON.stringify({ user: auth.user, token: auth.accessToken }));
    window.dispatchEvent(new Event('evride:session'));
  }, []);
  const signOut = useCallback(() => {
    localStorage.removeItem(KEY);
    window.dispatchEvent(new Event('evride:session'));
  }, []);
  return <SessionContext.Provider value={{ session, ready, signIn, signOut }}>{children}</SessionContext.Provider>;
}
export const useSession = () => useContext(SessionContext);
