#!/usr/bin/env node

import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const entryUrl = new URL("../.output/server/index.mjs", import.meta.url);
const entry = fileURLToPath(entryUrl);

if (!existsSync(entry)) {
  console.error("[start] Missing production server. Run `npm run build` first.");
  process.exit(1);
}

const port = process.env.PORT || "8080";
const host = process.env.HOST || "0.0.0.0";

const child = spawn(process.execPath, ["--enable-source-maps", entry], {
  stdio: "inherit",
  env: {
    ...process.env,
    HOST: host,
    PORT: port,
  },
});

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => child.kill(signal));
}

child.on("error", (error) => {
  console.error(`[start] Failed to start production server: ${error.message}`);
  process.exit(127);
});

child.on("exit", (code, signal) => {
  if (signal) process.exit(128 + (process.constants?.os?.signals?.[signal] ?? 1));
  process.exit(code ?? 1);
});
