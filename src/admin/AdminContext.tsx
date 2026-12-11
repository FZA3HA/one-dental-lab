import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, setCsrf, refreshCsrf } from '@/lib/api';
import type { AuthUser } from '@/lib/types';

type AdminContextValue = { user: AuthUser | null; loading: boolean; refresh: () => Promise<void>; logout: () => Promise<void> };
const Ctx = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  async function refresh() {
    try { const data = await api<{ user: AuthUser }>('/auth/me'); setUser(data.user); await refreshCsrf(); }
    catch { setUser(null); setCsrf(null); }
    finally { setLoading(false); }
  }
  useEffect(() => { refresh(); }, []);
  async function logout() { try { await api('/auth/logout', { method: 'POST' }); } catch { /* ignore */ } setUser(null); setCsrf(null); }
  return <Ctx.Provider value={{ user, loading, refresh, logout }}>{children}</Ctx.Provider>;
}

export function useAdmin(): AdminContextValue { const v = useContext(Ctx); if (!v) throw new Error('AdminProvider missing'); return v; }

export function can(user: AuthUser | null, permission: string): boolean {
  if (!user) return false; if (user.role === 'OWNER') return true; return user.permissions.includes(permission);
}
