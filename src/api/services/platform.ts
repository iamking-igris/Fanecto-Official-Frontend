import { api } from "../client.ts";
import {
  mapPlatformConfig,
  setPlatformConfig,
  type PlatformConfig,
} from "../../lib/fanecto/platform-config.ts";

let latestRequest = 0;

/** GET /api/v1/platform/config — public, unauthenticated. */
export async function fetchPlatformConfig(): Promise<PlatformConfig> {
  const requestId = ++latestRequest;
  const raw = await api.get<unknown>("/api/v1/platform/config", { auth: false });
  const mapped = mapPlatformConfig(raw);
  if (requestId === latestRequest) setPlatformConfig(mapped);
  return mapped;
}
