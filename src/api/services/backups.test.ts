import assert from "node:assert/strict";
import { ApiError } from "../errors.ts";
import { test } from "node:test";
import { clearAccessToken, setAccessToken } from "../session.ts";
import { backupStartErrorMessage, createBackup, getBackupDownload, getBackupStatus } from "./backups.ts";

test("backup status, creation and download use authenticated versioned API routes", async () => {
  const originalFetch = globalThis.fetch;
  const originalBase = process.env.VITE_API_BASE_URL;
  const calls: { url: URL; init: RequestInit }[] = [];
  try {
    process.env.VITE_API_BASE_URL = "https://api.example.test";
    setAccessToken("synthetic-admin-token");
    globalThis.fetch = async (url, init) => {
      calls.push({ url: new URL(String(url)), init: init ?? {} });
      return new Response(JSON.stringify({ ok: true }));
    };
    await getBackupStatus();
    await createBackup();
    await getBackupDownload("test/id");
    assert.deepEqual(calls.map(({ url, init }) => [url.origin, url.pathname, init.method]), [
      ["https://api.example.test", "/api/v1/admin/backups", "GET"],
      ["https://api.example.test", "/api/v1/admin/backups", "POST"],
      ["https://api.example.test", "/api/v1/admin/backups/test%2Fid/download", "POST"],
    ]);
    for (const { init } of calls) {
      assert.equal(new Headers(init.headers).get("Authorization"), "Bearer synthetic-admin-token");
    }
  } finally {
    globalThis.fetch = originalFetch;
    clearAccessToken();
    if (originalBase === undefined) delete process.env.VITE_API_BASE_URL;
    else process.env.VITE_API_BASE_URL = originalBase;
  }
});

test("manual backup shows only the known startup diagnostic", () => {
  const error = (code: string) => new ApiError({
    kind: "server", status: 503, message: "Generic server error",
    raw: JSON.stringify({ error: { code, message: "private details" } }),
  });
  assert.match(backupStartErrorMessage(error("backup_start_neon_connection")), /Neon/);
  assert.match(backupStartErrorMessage(error("backup_start_r2_history_read")), /read backup history/);
  assert.match(backupStartErrorMessage(error("backup_start_r2_history_write")), /write permission/);
  assert.equal(backupStartErrorMessage(error("unknown")), "Generic server error");
});
