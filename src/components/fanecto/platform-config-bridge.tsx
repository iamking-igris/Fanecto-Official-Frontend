import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { fetchPlatformConfig } from "@/api/services/platform";
import { isBackendConfigured } from "@/api";

export function PlatformConfigBridge() {
  const pathname = useRouterState({
    select: s => s.location.pathname === "/register" || s.location.pathname === "/" ? s.location.pathname : "",
  });
  useEffect(() => {
    if (!isBackendConfigured()) return;
    const refresh = () => {
      if (document.visibilityState === "hidden") return;
      void fetchPlatformConfig().catch(() => {
        // Retain the last known config; backend checks all registration writes.
      });
    };
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    // Refresh public registration/marketing while open, without continuously
    // polling the configuration from every authenticated workspace.
    const interval = pathname === "/register" || pathname === "/" ? window.setInterval(refresh, 30_000) : undefined;
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [pathname]);
  return null;
}
