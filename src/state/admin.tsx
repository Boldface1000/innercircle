import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const KEY = "ic_admin_v1";

interface AdminCtx {
  token: string | null;
  setToken: (t: string | null) => void;
  isAuthed: boolean;
}

const Ctx = createContext<AdminCtx | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(null);

  useEffect(() => {
    try {
      const t = localStorage.getItem(KEY);
      if (t) setTokenState(t);
    } catch {}
  }, []);

  const setToken = (t: string | null) => {
    setTokenState(t);
    try {
      if (t) localStorage.setItem(KEY, t);
      else localStorage.removeItem(KEY);
    } catch {}
  };

  const value = useMemo<AdminCtx>(() => ({ token, setToken, isAuthed: !!token }), [token]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAdmin must be used inside AdminProvider");
  return c;
}