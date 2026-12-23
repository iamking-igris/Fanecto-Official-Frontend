import { PayoutSettings } from "@/components/fanecto/payout-settings";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ReasonDialog } from "@/components/fanecto/reason-dialog";
import * as admin from "@/api/services/admin";

import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/admin/")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <View />
    </RoleGate>
  ),
});

const queues = {
  people: "People & badges",
  listings: "Listings",
  inspections: "Inspections",
  quotes: "Quotes",
  agreements: "Agreements",
  rooms: "Roommates",
  connections: "Connections",
  rent: "Rent requests",
  payments: "Payments",
  refunds: "Refunds",
  payouts: "Payout accounts",
  support: "Support",
  reviews: "Reviews",
  audit: "Audit log",
};
type Kind = keyof typeof queues;
function View() {
  const [kind, select] = useState<Kind | "api">("people");
  const [counts, set] = useState<Record<string, number>>({});
  useEffect(() => {
    let active = true;
    Promise.all(
      Object.keys(queues)
        .slice(0, 3)
        .concat("payments")
        .map(async (k) => [k, (await admin.records(k, 0, "")).total] as const),
    )
      .then((a) => {
        if (active) set(Object.fromEntries(a));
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

function Queue({ kind }: { kind: Kind }) {
  const [page, go] = useState(0),
    [q, search] = useState(""),
    [revision, refresh] = useState(0);
  const [data, set] = useState<{ items: admin.AdminRecord[]; total: number }>();
  const [error, fail] = useState(""),
    [notice, tell] = useState(""),
    [busy, lock] = useState(false);
  const [decision, choose] = useState<{
    id: string;
    action: string;
    name: string;
  }>();
  useEffect(() => {
    let active = true;
    set(undefined);
    fail("");
    const timer = setTimeout(() => {
      admin
        .records(kind, page, q)
        .then((r) => {
          if (active) set(r);
        })
        .catch(() => {
          if (active)
            fail(
              "Unable to load records. Check administrator access and API availability.",
            );
        });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [kind, page, q, revision]);
  async function save(reason: string) {
    if (!decision || busy) return;
    const { id, action } = decision;
    lock(true);
    tell("");
    try {
      if (kind === "people") {
        const result = await useFanecto
          .getState()
          .adminToggleFanectoVerified(id, action === "award", reason);
        if (!result.ok) throw new Error();
      } else await admin.decide(kind, id, action, reason);
      tell("Decision saved and logged.");
    } catch {
      tell(
        "Unable to confirm this change. Review the refreshed record before retrying.",
      );
    } finally {
      refresh((x) => x + 1);
      lock(false);
    }
  }
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold">
          {queues[kind]} {data?.total}
        </h2>
        <input
          aria-label="Search records"
          className="min-w-0 grow rounded-lg border bg-transparent p-2"
          placeholder="Search by name, ID or status"
          value={q}
          maxLength={100}
          onChange={(e) => {
            search(e.target.value);
            go(0);
          }}
        />
        <Button variant="outline" onClick={() => refresh((x) => x + 1)}>
          Refresh
        </Button>
      </div>
      <p role="status">
        {notice ||
          error ||
          (!data ? "Loading…" : data.items.length ? "" : "No matching records")}
      </p>
      {error && notice && <p role="alert">{error}</p>}
      {data?.items.map((r) => (
        <article
          key={r.id}
          className="surface-ops space-y-3 p-4 text-sm [overflow-wrap:anywhere]"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <strong>
              {String(
                r.fields.display_name ||
                  r.fields.title ||
                  r.fields.subject ||
                  r.fields.action ||
                  r.id,
              )}
            </strong>
            <time>{new Date(r.date).toLocaleString("en-NG")}</time>
          </div>
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries({ id: r.id, ...r.fields })
              .filter(([, v]) => v != null)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs capitalize opacity-70">
                    {k.replaceAll("_", " ")}
                  </dt>
                  <dd>
                    {typeof v === "boolean"
                      ? v
                        ? "Yes"
                        : "No"
                      : typeof v === "number" &&
                          ["amount", "total_payable"].includes(k)
                        ? "₦" + Number(v).toLocaleString("en-NG")
                        : String(v)}
                  </dd>
                </div>
              ))}
          </dl>
          {r.actions.map((action) => (
            <Button
              key={action}
              disabled={busy}
              size="sm"
              className="mr-2 capitalize"
              onClick={() =>
                choose({
                  id: r.id,
                  action,
                  name: String(r.fields.display_name || r.fields.title || r.id),
                })
              }
            >
              {action}
              {kind === "people" ? " Fanecto Verified" : ""}
            </Button>
          ))}
        </article>
      ))}
      <div className="flex items-center gap-3">
        <Button variant="outline" disabled={!page} onClick={() => go(page - 1)}>
          Previous
        </Button>
        {page + 1}
        <Button
          variant="outline"
          disabled={!data || (page + 1) * 20 >= data.total}
          onClick={() => go(page + 1)}
        >
          Next
        </Button>
      </div>
      <ReasonDialog
        key={decision?.id ?? "closed"}
        open={!!decision}
        onOpenChange={(v) => {
          if (!v) choose(undefined);
        }}
        title={decision?.action ?? "Confirm"}
        description={
          "Record a reason for this decision on " +
          decision?.name +
          " (500 characters maximum)."
        }
        onConfirm={save}
      />
    </section>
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
