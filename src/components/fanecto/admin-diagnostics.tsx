import { useState } from "react";
import { Button } from "@/components/ui/button";
import * as admin from "@/api/services/admin";
export function Diagnostics({
  healthOnly = false,
}: { healthOnly?: boolean } = {}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">
        {healthOnly ? "Connectivity checks" : "API Centre"}
      </h2>
      <p className="text-sm">
        Runs on the connected backend. Each check is logged. Wait 30 seconds
        between repeats.
      </p>
      {Object.entries({
        database: "Database query",
        identity: "Identity review queue",
        email: "Resend · send a test email to your verified admin address",
        storage: "Cloudflare R2 configuration",
        payments: "Payment configuration",
      })
        .filter(
          ([k]) =>
            !healthOnly ||
            k === "database" ||
            k === "storage" ||
            k === "payments",
        )
        .map(([k, label]) => (
          <Probe key={k} service={k} label={label} />
        ))}
    </section>
  );
}
function Probe({ service, label }: { service: string; label: string }) {
  const [busy, lock] = useState(false),
    [status, set] = useState("");
  async function run() {
    lock(true);
    set("");
    try {
      const r = await admin.diagnostic(service);
      set(
        r.result +
          " · " +
          r.ms +
          " ms · " +
          new Date(r.at).toLocaleString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }),
      );
    } catch (e) {
      set(e instanceof Error ? e.message : "Check failed");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="surface-ops flex flex-wrap items-center justify-between gap-3 p-4">
      <div className="min-w-0 flex-1">
        <strong>{label}</strong>
        <p className="text-sm" role="status">
          {status}
        </p>
      </div>
      <Button disabled={busy} onClick={run}>
        {busy ? "Checking…" : service === "email" ? "Send test" : "Run check"}
      </Button>
    </div>
  );
}
