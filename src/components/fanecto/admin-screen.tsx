import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { Queue, type Kind } from "@/components/fanecto/admin-queue";
import { Diagnostics } from "@/components/fanecto/admin-diagnostics";
import { SafetyQueue } from "@/components/fanecto/rental-safety";
import { PayoutSettings } from "@/components/fanecto/payout-settings";
import { AgreementList } from "@/components/fanecto/agreement-view";
import { Button } from "@/components/ui/button";
import * as admin from "@/api/services/admin";
import {
  formatAdminNaira,
  humanizeLabel,
  humanizeProvider,
  humanizeStatus,
} from "@/lib/fanecto/admin-display";

const pages: Record<
  string,
  { title: string; description: string; queues?: Kind[] }
> = {
  overview: {
    title: "Overview",
    description:
      "Platform activity and the decisions that need your attention.",
  },
  "action-centre": {
    title: "Action Centre",
    description: "Prioritise unresolved work across the platform.",
  },
  analytics: {
    title: "Platform Analytics",
    description: "Live record counts grouped by role and workflow status.",
  },
  users: {
    title: "User Management",
    description:
      "Search the complete user directory and manage account access.",
    queues: ["users"],
  },
  verification: {
    title: "Identity Verification",
    description:
      "Review submitted documents privately. Approval is separate from the Fanecto trust badge.",
    queues: ["identity"],
  },
  verified: {
    title: "Fanecto Verified",
    description:
      "Award or revoke Fanecto’s discretionary red check for trusted landlords, agents and inspectors.",
    queues: ["badges"],
  },
  suspensions: {
    title: "Trust & Safety",
    description:
      "Review safety incidents, appeals, restricted accounts and reported reviews.",
    queues: ["suspended", "reviews"],
  },
  properties: {
    title: "Properties & Listings",
    description: "Monitor property inventory and publication status.",
    queues: ["listings"],
  },
  inspections: {
    title: "Inspections",
    description:
      "Track inspections, access, reports, payouts and negotiated quotes.",
    queues: ["inspections", "quotes"],
  },
  agents: {
    title: "Agent Management",
    description: "Manage agent accounts and track their agreements.",
    queues: ["agents", "agreements"],
  },
  agreements: {
    title: "Agreements",
    description: "Review landlord and agent agreements.",
    queues: ["agreements"],
  },
  roommates: {
    title: "Roommate Management",
    description: "Review roommate listings and connection records.",
    queues: ["rooms", "connections"],
  },
  payments: {
    title: "Transactions",
    description: "Inspect payment records and rent requests.",
    queues: ["payments", "rent"],
  },
  payouts: {
    title: "Payouts & Settlements",
    description: "Review eligible settlements and payout accounts.",
    queues: ["payouts"],
  },
  refunds: {
    title: "Refunds",
    description: "Review refund requests and their processing status.",
    queues: ["refunds"],
  },
  revenue: {
    title: "Revenue",
    description:
      "Recorded gross payment amounts and platform fees, grouped by provider and status.",
  },
  communications: {
    title: "Communication Oversight",
    description:
      "Monitor conversation metadata and restrictions. Private message contents are not exposed.",
    queues: ["communications"],
  },
  support: {
    title: "Help & Support",
    description: "Triage, resolve and reopen submitted support tickets.",
    queues: ["support"],
  },
  reports: {
    title: "Reports & Disputes",
    description:
      "Review reports raised through support and rental safety incidents. Search tickets by category.",
    queues: ["support"],
  },
  announcements: {
    title: "Announcements",
    description: "Publish in-app announcements to an active user audience.",
    queues: ["announcements"],
  },
  roles: {
    title: "Admin Roles & Permissions",
    description:
      "Review administrator access. The backend currently supports one administrator role; scoped roles are not configured.",
    queues: ["admins"],
  },
  "audit-logs": {
    title: "Audit Logs",
    description:
      "Search attributable administrative decisions and service checks.",
    queues: ["audit"],
  },
  health: {
    title: "System Health",
    description: "Check the connected backend and configured integrations.",
  },
  "api-centre": {
    title: "API Centre",
    description:
      "Run bounded service checks; no arbitrary URLs, keys or payloads.",
  },
  settings: {
    title: "Platform Settings",
    description:
      "Current server configuration and product rules. Changes to deployment-managed values require backend configuration.",
  },
};
export function AdminScreen({ section }: { section: string }) {
  const page = pages[section];
  return (
    <RoleGate allow={["admin"]}>
      <div className="mx-auto min-w-0 max-w-7xl space-y-6">
        <PageHeader
          invert
          kicker="Fanecto Control Centre"
          title={page.title}
          description={page.description}
        />
        {["overview", "action-centre", "analytics", "revenue"].includes(
          section,
        ) && <Dashboard section={section} />}
        {section === "verified" && (
          <div className="surface-ops flex items-center gap-3 p-4">
            <BadgeCheck className="size-6 fill-red-600 text-white" />
            <div>
              <strong>Fanecto Verified</strong>
              <p className="text-sm opacity-70">
                Award based on reliable transactions and adherence to platform
                rules, not identity verification alone.
              </p>
            </div>
          </div>
        )}
        {["suspensions", "reports"].includes(section) && <SafetyQueue />}
        {section === "agreements" && <AgreementList role="admin" />}
        {section === "payouts" && <PayoutSettings section="payouts" />}
        {section === "refunds" && <PayoutSettings section="refunds" />}
        {section === "health" && (
          <>
            <Diagnostics healthOnly />
            <Configuration />
          </>
        )}
        {section === "api-centre" && <Diagnostics />}
        {section === "settings" && <Configuration />}
        {section === "announcements" && <Announcements />}
        {page.queues?.map((kind) => (
          <Queue key={kind} kind={kind} />
        ))}
      </div>
    </RoleGate>
  );
}

function Dashboard({ section }: { section: string }) {
  const [stats, setStats] = useState<admin.Metrics>();
  const [error, setError] = useState("");
  const [rev, refresh] = useState(0);
  useEffect(() => {
    let live = true;
    setError("");
    admin
      .metrics()
      .then((r) => {
        if (live) setStats(r);
      })
      .catch((e) => {
        if (live) setError(e.message || "Unable to load metrics");
      });
    return () => {
      live = false;
    };
  }, [rev]);
  const sum = (rows?: Record<string, number>) =>
    rows ? Object.values(rows).reduce((a, b) => a + b, 0) : undefined;
  const totals = [
    ["User accounts", sum(stats?.roles), "/admin/users"],
    ["Properties", sum(stats?.listings), "/admin/properties"],
    ["Inspections", sum(stats?.inspections), "/admin/inspections"],
    ["Transactions", sum(stats?.payments), "/admin/payments"],
  ] as const;
  const actions = [
    [
      "Identity pending",
      stats?.verification.pending ?? 0,
      "/admin/verification",
    ],
    [
      "Open support tickets",
      (stats?.support.submitted ?? 0) + (stats?.support.reviewing ?? 0),
      "/admin/support",
    ],
    ["Refunds initiated", stats?.refunds.initiated ?? 0, "/admin/refunds"],
  ] as const;
  const money = (n: number) => formatAdminNaira(n);
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-xs opacity-70" role="status">
          {error ||
            (stats ? "Connected backend records" : "Loading platform data…")}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refresh((v) => v + 1)}
        >
          <RefreshCw className="mr-2 size-4" />
          Refresh
        </Button>
      </div>
      {section === "overview" && (
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {totals.map(([label, value, to]) => (
            <Link
              key={to}
              to={to as never}
              className="surface-ops relative p-4 hover:ring-1 hover:ring-primary"
            >
              <span className="text-sm opacity-70">{label}</span>
              <strong className="mt-2 block text-3xl">
                {value?.toLocaleString() ?? "—"}
              </strong>
              <ArrowUpRight className="absolute right-3 top-3 size-4 opacity-50" />
            </Link>
          ))}
        </div>
      )}
      {["overview", "action-centre"].includes(section) && (
        <div className="surface-ops p-4">
          <h2 className="mb-3 text-lg font-semibold">Needs attention</h2>
          {actions.map(([label, value, to]) => (
            <Link
              key={to}
              to={to as never}
              className="flex items-center justify-between border-t border-ops-foreground/10 py-4"
            >
              <span>{label}</span>
              <span className="flex items-center gap-3 font-semibold">
                {stats ? value : "—"}{" "}
                <ArrowUpRight className="size-4 opacity-60" />
              </span>
            </Link>
          ))}
          <Link
            to={"/admin/suspensions" as never}
            className="block border-t border-ops-foreground/10 py-4"
          >
            Review trust & safety <ArrowUpRight className="inline size-4" />
          </Link>
          <Link
            to={"/admin/payouts" as never}
            className="block border-t border-ops-foreground/10 py-4"
          >
            Review payouts <ArrowUpRight className="inline size-4" />
          </Link>
        </div>
      )}
      {section === "analytics" && stats && (
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              "roles",
              "verification",
              "listings",
              "inspections",
              "payments",
              "support",
            ] as const
          ).map((k) => (
            <div className="surface-ops p-5" key={k}>
              <h2 className="mb-4 font-semibold">{humanizeLabel(k)}</h2>
              {Object.entries(stats[k]).map(([label, n]) => (
                <div key={label} className="mb-3">
                  <div className="flex justify-between text-sm">
                    <span>{humanizeStatus(label)}</span>
                    <span>{n}</span>
                  </div>
                  <div className="mt-1 h-2 rounded bg-ops-foreground/10">
                    <div
                      className="h-2 rounded bg-primary"
                      style={{
                        width:
                          (100 * n) / Math.max(1, sum(stats[k]) ?? 1) + "%",
                      }}
                    />
                  </div>
                </div>
              ))}
              {!Object.keys(stats[k]).length && (
                <p className="text-sm opacity-60">No records</p>
              )}
            </div>
          ))}
        </div>
      )}
      {section === "revenue" && stats && (
        <div className="surface-ops overflow-x-auto p-4">
          <p className="mb-4 text-sm opacity-70">
            Includes test and failed records where present. Recorded fees are
            not reconciled or net revenue.
          </p>
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Status</th>
                <th>Records</th>
                <th>Gross</th>
                <th>Recorded fee</th>
              </tr>
            </thead>
            <tbody>
              {stats.revenue.map((r) => (
                <tr
                  key={r.provider + r.status}
                  className="border-t border-ops-foreground/10"
                >
                  <td className="py-3">{humanizeProvider(r.provider)}</td>
                  <td>{humanizeStatus(r.status)}</td>
                  <td>{r.count}</td>
                  <td>{money(r.amount)}</td>
                  <td>{money(r.fee)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!stats.revenue.length && <p className="py-4">No payment records.</p>}
        </div>
      )}
      {section === "overview" && (
        <div className="surface-ops p-4">
          <h2 className="font-semibold">Operational shortcuts</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {[
              ["Audit logs", "audit-logs"],
              ["Platform analytics", "analytics"],
              ["API Centre", "api-centre"],
            ].map(([label, path]) => (
              <Link
                key={path}
                to={("/admin/" + path) as never}
                className="rounded-lg border border-ops-foreground/10 p-3"
              >
                {label} <ArrowUpRight className="float-right size-4" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
function Configuration() {
  const [data, set] = useState<Record<string, string | number | boolean>>();
  const [error, fail] = useState("");
  useEffect(() => {
    let active = true;
    admin
      .configuration()
      .then((r) => {
        if (active) set(r);
      })
      .catch((e) => {
        if (active) fail(e.message);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <div className="surface-ops space-y-3 p-5">
      <p role="status">
        {error ||
          (!data
            ? "Loading configuration…"
            : "Server configuration · read only")}
      </p>
      {data &&
        Object.entries(data).map(([k, v]) => (
          <div
            key={k}
            className="flex flex-wrap justify-between gap-3 border-t border-ops-foreground/10 py-3"
          >
            <span>{humanizeLabel(k)}</span>
            <strong>
              {typeof v === "boolean"
                ? v
                  ? "Enabled"
                  : "Disabled"
                : k.endsWith("_rate")
                  ? Number(v) * 100 + "%"
                  : k.endsWith("_ngn")
                    ? formatAdminNaira(v)
                    : humanizeStatus(v) || String(v)}
            </strong>
          </div>
        ))}
    </div>
  );
}
function Announcements() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("all");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="surface-ops space-y-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          busy ||
          !window.confirm(
            "Publish this in-app announcement to " +
              audience +
              " active users?",
          )
        )
          return;
        setBusy(true);
        setNotice("");
        try {
          const r = await admin.announce(title, message, audience);
          setNotice(
            "Published to " + r.recipients + " users. Refresh history below.",
          );
          setTitle("");
          setMessage("");
        } catch (e) {
          setNotice(e instanceof Error ? e.message : "Publish failed");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className="block text-sm">
        Audience
        <select
          className="mt-1 block w-full rounded-lg border bg-background p-3 text-foreground"
          value={audience}
          onChange={(e) => setAudience(e.target.value)}
        >
          {["all", "student", "seeker", "landlord", "agent", "inspector"].map(
            (x) => (
              <option key={x} value={x}>
                {x === "all" ? "All active non-admin users" : humanizeStatus(x)}
              </option>
            ),
          )}
        </select>
      </label>
      <label className="block text-sm">
        Title
        <input
          required
          maxLength={200}
          className="mt-1 block w-full rounded-lg border bg-transparent p-3"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <label className="block text-sm">
        Message
        <textarea
          required
          maxLength={1000}
          rows={4}
          className="mt-1 block w-full rounded-lg border bg-transparent p-3"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>
      <Button type="submit" disabled={busy || !title.trim() || !message.trim()}>
        {busy ? "Publishing…" : "Publish announcement"}
      </Button>
      <p role="status">{notice}</p>
    </form>
  );
}
