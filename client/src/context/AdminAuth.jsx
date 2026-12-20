import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, tokenStore } from "../lib/api";

const AuthCtx = createContext(null);
export const useAdminAuth = () => useContext(AuthCtx);

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    (async () => {
      if (!tokenStore.get()) return setChecking(false);
      try {
        const res = await api.me();
        setAdmin(res.admin);
      } catch {
        tokenStore.clear();
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.login(email, password);
    tokenStore.set(res.token);
    setAdmin(res.admin);
    return res.admin;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setAdmin(null);
  }, []);

  return (
    <AuthCtx.Provider value={{ admin, checking, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}
