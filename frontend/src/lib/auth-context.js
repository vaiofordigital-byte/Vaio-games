import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, apiError } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async () => {
    const token = localStorage.getItem("vaio_access");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (e) {
      localStorage.removeItem("vaio_access");
      localStorage.removeItem("vaio_refresh");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("vaio_access", data.access_token);
    localStorage.setItem("vaio_refresh", data.refresh_token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ email, password, display_name, username }) => {
    const { data } = await api.post("/auth/register", { email, password, display_name, username });
    localStorage.setItem("vaio_access", data.access_token);
    localStorage.setItem("vaio_refresh", data.refresh_token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("vaio_access");
    localStorage.removeItem("vaio_refresh");
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (e) { /* ignore */ }
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshMe, setUser }),
    [user, loading, login, register, logout, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export { apiError };
