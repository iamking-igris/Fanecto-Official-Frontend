import { api } from "../client.ts";

export const SECURITY_EVENTS = [
  "login_success", "login_failed", "login_throttled", "auth_throttled",
  "api_unauthorized", "api_forbidden", "api_throttled", "api_server_error",
] as const;
export type SecurityEvent = typeof SECURITY_EVENTS[number];
export interface SecuritySummary {
  generated_at: number;
  window_start: number;
  totals: Record<SecurityEvent, number>;
  hourly: (Record<SecurityEvent, number> & { hour: number })[];
  last_seen: Partial<Record<SecurityEvent, number>>;
  alert: "normal" | "elevated";
  monitor_status: "active" | "degraded";
}
export function getSecuritySummary() {
  return api.get<SecuritySummary>("/api/v1/admin/security-monitoring");
}
