import { createContext, useContext, type ReactNode } from "react";

const SessionReady = createContext(false);

// Transient UI state, never persisted or used as proof of authentication.
export function useSessionReady() {
  return useContext(SessionReady);
}

export function AuthProvider({ children, ready }: { children: ReactNode; ready: boolean }) {
  return <SessionReady.Provider value={ready}>{children}</SessionReady.Provider>;
}
