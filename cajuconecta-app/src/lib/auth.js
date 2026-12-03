import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearTokens, getTokens, loadTokens, onSessionExpired, saveTokens } from './api';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onSessionExpired(() => setUser(null));
    (async () => {
      const t = await loadTokens();
      if (t) {
        try {
          setUser(await api('/users/me'));
        } catch {
          await clearTokens();
        }
      }
      setReady(true);
    })();
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await api('/auth/login', { method: 'POST', body: { email: email.trim(), password }, auth: false });
    await saveTokens(r);
    setUser(r.user);
  }, []);

  const register = useCallback(async (payload) => {
    const r = await api('/auth/register', { method: 'POST', body: payload, auth: false });
    await saveTokens(r);
    setUser(r.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      const t = getTokens();
      if (t?.refreshToken) await api('/auth/logout', { method: 'POST', body: { refreshToken: t.refreshToken } });
    } catch {}
    await clearTokens();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, login, register, logout, setUser }),
    [user, ready, login, register, logout]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
