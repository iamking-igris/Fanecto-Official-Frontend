/**
 * Public platform configuration consumed from GET /api/v1/platform/config.
 * Missing fields fall back to the values currently hard-coded in the product.
 */

export type PlatformConfig = {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  signupsEnabled: boolean;
  seekerSignupsEnabled: boolean;
  platformFeePct: number;
  supportEmail: string;
  supportWhatsapp: string;
};

export const DEFAULT_PLATFORM_CONFIG: PlatformConfig = {
  maintenanceMode: false,
  maintenanceMessage: "",
  signupsEnabled: true,
  seekerSignupsEnabled: false,
  platformFeePct: 5,
  supportEmail: "",
  supportWhatsapp: "",
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asBool(value: unknown, fallback: boolean): boolean {
  if (value === true || value === 1 || value === "true" || value === "1") return true;
  if (value === false || value === 0 || value === "false" || value === "0") return false;
  return fallback;
}

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asPct(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

export function mapPlatformConfig(raw: unknown): PlatformConfig {
  const row = asRecord(raw);
  return {
    maintenanceMode: asBool(row.maintenance_mode ?? row.maintenanceMode, false),
    maintenanceMessage: asText(row.maintenance_message ?? row.maintenanceMessage),
    signupsEnabled: asBool(row.signups_enabled ?? row.signupsEnabled, true),
    seekerSignupsEnabled: asBool(row.seeker_signups_enabled ?? row.seekerSignupsEnabled, false),
    platformFeePct: asPct(row.platform_fee_pct ?? row.platformFeePct, 5),
    supportEmail: asText(row.support_email ?? row.supportEmail),
    supportWhatsapp: asText(row.support_whatsapp ?? row.supportWhatsapp),
  };
}

let current: PlatformConfig = { ...DEFAULT_PLATFORM_CONFIG };
const listeners = new Set<() => void>();

export function getPlatformConfig(): PlatformConfig {
  return current;
}

export function setPlatformConfig(next: PlatformConfig) {
  current = next;
  for (const listener of listeners) listener();
}

export function subscribePlatformConfig(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPlatformFeePct(): number {
  return current.platformFeePct;
}

export function getPlatformFeeRate(): number {
  return current.platformFeePct / 100;
}

export function formatPlatformFeeLabel(pct = current.platformFeePct): string {
  const rounded = Number(pct.toFixed(2));
  return `${rounded}%`;
}

export function platformFeeExampleTotal(rent = 500_000, pct = current.platformFeePct): number {
  return Math.round(rent * (1 + pct / 100));
}
