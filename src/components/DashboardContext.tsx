"use client";

import {
  createContext,
  useContext,
  useRef,
  useCallback,
  type ReactNode,
} from "react";

type DashboardContextType = {
  registerRefresh: (fn: () => void) => void;
  triggerRefresh: () => void;
};

const DashboardContext = createContext<DashboardContextType>({
  registerRefresh: () => {},
  triggerRefresh: () => {},
});

export function DashboardProvider({ children }: { children: ReactNode }) {
  const refreshRef = useRef<() => void>(() => {});

  const registerRefresh = useCallback((fn: () => void) => {
    refreshRef.current = fn;
  }, []);

  const triggerRefresh = useCallback(() => {
    refreshRef.current();
  }, []);

  return (
    <DashboardContext.Provider value={{ registerRefresh, triggerRefresh }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  return useContext(DashboardContext);
}
