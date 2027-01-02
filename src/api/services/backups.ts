import { request } from "../client.ts";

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
