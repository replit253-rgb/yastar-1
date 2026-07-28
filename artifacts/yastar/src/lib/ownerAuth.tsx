import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export interface OwnerSession {
  authenticated: boolean;
  accountId: number | null;
  email?: string;
  businessName?: string;
}

interface OwnerAuthContextType {
  session: OwnerSession | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refetch: () => Promise<void>;
}

const OwnerAuthContext = createContext<OwnerAuthContextType | null>(null);

export function OwnerAuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<OwnerSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchSession = useCallback(async () => {
    try {
      const existingToken = typeof window !== "undefined" ? localStorage.getItem("yastar_owner_token") : null;
      const headers: Record<string, string> = {};
      if (existingToken) {
        headers["authorization"] = `Bearer ${existingToken}`;
      }
      const res = await fetch(`${BASE}/api/owner/session`, { headers });
      const data: OwnerSession & { token?: string } = await res.json();
      if (data.token) {
        localStorage.setItem("yastar_owner_token", data.token);
      }
      setSession(data);
    } catch {
      setSession({ authenticated: false, accountId: null });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  const login = async (email: string, password: string) => {
    const res = await fetch(`${BASE}/api/owner/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error ?? "Login gagal");
    }
    const data: OwnerSession & { token?: string } = await res.json();
    if (data.token) {
      localStorage.setItem("yastar_owner_token", data.token);
    }
    setSession(data);
  };

  const logout = async () => {
    await fetch(`${BASE}/api/owner/logout`, { method: "POST" });
    if (typeof window !== "undefined") {
      localStorage.removeItem("yastar_owner_token");
    }
    setSession({ authenticated: false, accountId: null });
  };

  return (
    <OwnerAuthContext.Provider
      value={{ session, isLoading, login, logout, refetch: fetchSession }}
    >
      {children}
    </OwnerAuthContext.Provider>
  );
}

export function useOwnerAuth() {
  const ctx = useContext(OwnerAuthContext);
  if (!ctx) throw new Error("useOwnerAuth must be used inside OwnerAuthProvider");
  return ctx;
}
