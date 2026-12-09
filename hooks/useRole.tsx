"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Peran } from "@/lib/types";
import { PIN_DEMO, ROLE_KEY } from "@/lib/constants";
import { createWebStorage } from "@/lib/storage";

interface RoleContextValue {
  peran: Peran;
  isReady: boolean;
  login: (pin: string) => boolean;
  logout: () => void;
}

const RoleContext = createContext<RoleContextValue | null>(null);

export function useRole(): RoleContextValue {
  const context = useContext(RoleContext);
  if (!context) throw new Error("useRole harus dipakai di dalam RoleProvider");
  return context;
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const storage = useMemo(() => createWebStorage("session"), []);
  const [peran, setPeran] = useState<Peran>("mahasiswa");
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const saved = storage.read(ROLE_KEY);
    if (saved === "pengelola" || saved === "mahasiswa") setPeran(saved);
    setIsReady(true);
  }, [storage]);

  const login = useCallback(
    (pin: string) => {
      if (pin.trim() !== PIN_DEMO) return false;
      setPeran("pengelola");
      storage.write(ROLE_KEY, "pengelola");
      return true;
    },
    [storage],
  );

  const logout = useCallback(() => {
    setPeran("mahasiswa");
    storage.write(ROLE_KEY, "mahasiswa");
  }, [storage]);

  const value = useMemo(
    () => ({ peran, isReady, login, logout }),
    [peran, isReady, login, logout],
  );

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}
