import { useCallback, useMemo, useState } from "react";
import { SidebarContext } from "./SidebarContext";
import type { SidebarProviderProps } from "./types";
import { readStoredCollapsed, storeCollapsed } from "./utils";

/** Open/collapsed state of the sidebar, persisted per device */
export const SidebarProvider = ({ children }: SidebarProviderProps) => {
  const [collapsed, setCollapsed] = useState(readStoredCollapsed);

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      storeCollapsed(!current);
      return !current;
    });
  }, []);

  const value = useMemo(() => ({ collapsed, toggle }), [collapsed, toggle]);

  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
};
