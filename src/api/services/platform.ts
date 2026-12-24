import { api } from "../client.ts";
import {
  mapPlatformConfig,
  setPlatformConfig,
  type PlatformConfig,
} from "../../lib/fanecto/platform-config.ts";

/** GET /api/v1/platform/config — public, unauthenticated. */
export async function fetchPlatformConfig(): Promise<PlatformConfig> {
  const raw = await api.get<unknown>("/api/v1/platform/config", { auth: false });
  const mapped = mapPlatformConfig(raw);
  setPlatformConfig(mapped);
  return mapped;
}
