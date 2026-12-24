import { useSyncExternalStore } from "react";
import {
  getPlatformConfig,
  subscribePlatformConfig,
  type PlatformConfig,
} from "./platform-config.ts";

export function usePlatformConfig(): PlatformConfig {
  return useSyncExternalStore(subscribePlatformConfig, getPlatformConfig, getPlatformConfig);
}
