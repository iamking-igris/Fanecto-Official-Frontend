import { request } from "../client.ts";
import { isApiError } from "../errors.ts";

export interface BackupRun {
  id: string;
  started_at: string;
  finished_at?: string;
  trigger: "manual" | "scheduled";
  status: "running" | "verified" | "failed" | "interrupted";
  encryption_mode?: "age" | "r2-managed";
  size_bytes?: number;
  sha256?: string;
  error?: string;
}

export interface BackupStatus {
  enabled: boolean;
  ready: boolean;
  issues: string[];
  can_manage: boolean;
  interval_hours: number;
  retention_days: number;
  encryption_mode?: "age" | "r2-managed";
  last_verified_at: string | null;
  next_due_at: string | null;
  overdue: boolean;
  total_verified_bytes: number;
  history: BackupRun[];
}

export const getBackupStatus = () => request<BackupStatus>({ path: "/api/v1/admin/backups" });
export const createBackup = () => request<{ id: string; status: "running" }>({
  path: "/api/v1/admin/backups", method: "POST", timeoutMs: 30_000,
});
export const getBackupDownload = (id: string) => request<{ url: string; expires_in: number }>({
  path: `/api/v1/admin/backups/${encodeURIComponent(id)}/download`, method: "POST",
});

const START_FAILURES: Record<string, string> = {
  backup_start_neon_connection: "Could not connect to the backup Neon database. Check the direct connection and database credentials.",
  backup_start_r2_history_read: "Could not read backup history from the private R2 bucket.",
  backup_start_r2_history_write: "Could not write to the private R2 bucket. Check that the backup token has object write permission.",
};

/** Only fixed backup diagnostics, never raw backend messages or credentials. */
export function backupStartErrorMessage(error: unknown): string {
  if (isApiError(error) && error.status === 503 && error.raw) {
    try {
      const code: unknown = JSON.parse(error.raw)?.error?.code;
      if (typeof code === "string" && Object.hasOwn(START_FAILURES, code)) return START_FAILURES[code];
    } catch { /* Unrecognised response: fall back to the safe error. */ }
  }
  return error instanceof Error ? error.message : "Could not start backup.";
}
