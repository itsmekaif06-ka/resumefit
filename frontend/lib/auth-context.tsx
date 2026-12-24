"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { apiGet, apiPost, setToken, clearToken, getToken } from "./api";

type User = {
  id: number;
  email: string;
  created_at: string;
};

type TokenResponse = {
  access_token: string;
  token_type: string;
  user_id: number;
  email: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    apiGet("/api/auth/me")
      .then((u) => setUser(u))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  async function login(email: string, password: string) {
    const res = (await apiPost("/api/auth/login", { email, password })) as TokenResponse;
    setToken(res.access_token);
    const me = (await apiGet("/api/auth/me")) as User;
    setUser(me);
  }

  async function signup(email: string, password: string) {
    const res = (await apiPost("/api/auth/signup", { email, password })) as TokenResponse;
    setToken(res.access_token);
    const me = (await apiGet("/api/auth/me")) as User;
    setUser(me);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
