import { PayoutSettings } from "@/components/fanecto/payout-settings";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Queue, queues, type Kind } from "@/components/fanecto/admin-queue";
import * as admin from "@/api/services/admin";

export const Route = createFileRoute("/admin/")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const [kind, select] = useState<Kind | "api">("people");
  const [counts, set] = useState<Record<string, number>>({});
  useEffect(() => {
    let active = true;
    admin
      .platformStats()
      .then((a) => {
        if (active)
          set({
            people: a.users,
            listings: a.properties,
            inspections: a.inspections,
            payments: a.payments,
          });
      })
      .catch(() => set({}));
    return () => {
      active = false;
    };
  }, []);
  return (
    <div className="space-y-6 min-w-0">
      <PageHeader
        invert
        kicker="Administration"
        title="Fanecto control"
        description="Review activity across the platform. Decisions are recorded in the audit log."
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(["people", "listings", "inspections", "payments"] as const).map(
          (k) => (
            <button
              key={k}
              onClick={() => select(k)}
              className="surface-ops p-4 text-left"
            >
              <span className="text-sm opacity-75">{queues[k]}</span>
              <strong className="block text-2xl">{counts[k] ?? "—"}</strong>
            </button>
          ),
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={kind === "api" ? "default" : "outline"}
          onClick={() => select("api")}
        >
          API Centre
        </Button>
        {(Object.keys(queues) as Kind[]).map((k) => (
          <Button
            key={k}
            size="sm"
            aria-pressed={kind === k}
            variant={kind === k ? "default" : "outline"}
            onClick={() => select(k)}
          >
            {queues[k]}
          </Button>
        ))}
      </div>
      {kind === "api" ? <Diagnostics /> : <Queue key={kind} kind={kind} />}
      <details className="surface-ops p-4">
        <summary className="cursor-pointer font-medium">
          Payout & refund approvals
        </summary>
        <PayoutSettings />
      </details>
    </div>
  );
}

function Diagnostics() {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">API Centre</h2>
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
      }).map(([k, label]) => (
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
          new Date(r.at).toLocaleTimeString(),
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
