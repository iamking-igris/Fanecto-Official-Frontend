import { useEffect } from "react";
import { fetchPlatformConfig } from "@/api/services/platform";
import { isBackendConfigured } from "@/api";

export function PlatformConfigBridge() {
  useEffect(() => {
    if (!isBackendConfigured()) return;
    void fetchPlatformConfig().catch(() => {
      // Defaults stay in place when the public config endpoint is unavailable.
    });
  }, []);
  return null;
}
