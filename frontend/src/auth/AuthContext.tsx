import { createContext, useContext, useEffect, useState } from 'react';
import { api, clearToken, getToken, setToken } from '../lib/api';
import type { User } from '../types';

type AuthCtx = { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void; refreshUser: () => Promise<void> };
const Ctx = createContext<AuthCtx>(null as any);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = getToken();
    if (!token) { setLoading(false); return; }
    api.me().then((u: any) => setUser(u)).catch(() => clearToken()).finally(() => setLoading(false));
  }, []);
  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setToken(res.access_token);
    const u: any = await api.me();
    setUser(u);
  };
  const logout = () => { clearToken(); setUser(null); };
  const refreshUser = async () => { const u: any = await api.me(); setUser(u); };
  return <Ctx.Provider value={{ user, loading, login, logout, refreshUser }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
