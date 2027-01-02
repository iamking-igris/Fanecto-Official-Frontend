import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { RoleGate } from "@/components/layout/role-gate";
import { Queue, type Kind } from "@/components/fanecto/admin-queue";
import { AdminSecurityMonitor } from "@/components/fanecto/admin-security-monitor";
import { Diagnostics } from "@/components/fanecto/admin-diagnostics";
import { SafetyQueue } from "@/components/fanecto/rental-safety";
import { PayoutSettings } from "@/components/fanecto/payout-settings";
import { AgreementList } from "@/components/fanecto/agreement-view";
import {
  AdminCard,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { Button } from "@/components/ui/button";
import * as admin from "@/api/services/admin";
import {
  formatAdminNaira,
  humanizeLabel,
  humanizeStatus,
} from "@/lib/fanecto/admin-display";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { fetchPlatformConfig } from "@/api/services/platform";

const pages: Record<
  string,
  { title: string; description: string; queues?: Kind[] }
> = {
  "action-centre": {
    title: "Action Centre",
    description: "Prioritise unresolved work across the platform.",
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
  communications: {
    title: "Communication Oversight",
    description:
      "Monitor conversation metadata and restrictions. Private message contents are not exposed.",
    queues: ["communications"],
  },
  reports: {
    title: "Reports & Disputes",
    description:
      "Review reports raised through support and rental safety incidents. Search tickets by category.",
    queues: ["support"],
  },
  announcements: {
    title: "Announcements",
    description: "Publish in-app announcements and email important updates to eligible users.",
    queues: ["announcements"],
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
export function AdminScreen({
  section,
  focusId,
}: {
  section: string;
  focusId?: string;
}) {
  const page = pages[section];
  if (!page) {
    return (
      <RoleGate allow={["admin"]}>
        <AdminError message="This admin page is not available." onRetry={() => undefined} />
      </RoleGate>
    );
  }
  return (
    <RoleGate allow={["admin"]}>
      <div className="mx-auto min-w-0 max-w-7xl space-y-6">
        <AdminPageHeader
          title={page.title}
          description={page.description}
          backTo={section === "action-centre" ? undefined : "/admin"}
          backLabel="Overview"
        />
        {section === "action-centre" && (
          <>
            <RegistrationVisibility />
            <ActionCentre />
          </>
        )}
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
            <AdminSecurityMonitor />
            <Diagnostics healthOnly />
            <Configuration />
          </>
        )}
        {section === "api-centre" && <Diagnostics />}
        {section === "settings" && <Configuration />}
        {section === "announcements" && <Announcements />}
        {page.queues?.map((kind) => (
          <Queue key={kind} kind={kind} focusId={focusId} />
        ))}
      </div>
    </RoleGate>
  );
}

function RegistrationVisibility() {
  const query = useAdminQuery(() => admin.getAdminSettings(), []);
  const [saving, setSaving] = useState(false);
  const value = query.data?.settings.platform?.seeker_signups_enabled;
  const supported = query.data?.schema.some(field => field.key === "platform.seeker_signups_enabled") && typeof value === "boolean";
  const enabled = value === true;
  const allSignupsOpen = query.data?.settings.platform?.signups_enabled !== false;

  async function changeVisibility(next: boolean) {
    if (!supported || saving || query.loading || query.error || enabled === next) return;
    setSaving(true);
    try {
      const result = await admin.patchAdminSettings({
        platform: { seeker_signups_enabled: next },
        reason: next ? "Enable apartment seeker registration from Action Centre" : "Pause apartment seeker registration from Action Centre",
      });
      query.setData(result);
      void fetchPlatformConfig().catch(() => undefined);
      toast.success(result.settings.platform?.seeker_signups_enabled === true
        ? "Apartment seeker registration enabled" : "Apartment seeker registration disabled");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to change registration visibility");
      query.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminCard className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Registration visibility</h2>
        <p className="mt-1 text-sm text-ops-muted">Manage the account types available on the public sign-up page.</p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-ops-foreground/10 pt-4">
        <div className="min-w-0 flex-1">
          <label htmlFor="seeker-signup-toggle" className="font-medium">Apartment seeker</label>
          <p className="mt-1 text-sm text-ops-muted">When off, new apartment seeker sign-ups are paused. Existing accounts can still sign in.</p>
        </div>
        <Switch id="seeker-signup-toggle" checked={enabled} onCheckedChange={next => void changeVisibility(next)}
          aria-label="Apartment seeker registration" disabled={!supported || saving || query.loading || !!query.error} />
      </div>
      {query.error ? <AdminError message={query.error} onRetry={query.refresh} /> : query.loading && !query.data ? (
        <p role="status" className="text-sm text-ops-muted">Loading registration settings…</p>
      ) : !supported ? (
        <p className="text-sm text-ops-muted">Registration controls will be available when the backend update is deployed.</p>
      ) : (
        <p role="status" className="text-sm text-ops-muted">{saving ? "Saving…" : enabled ? "Visible on registration" : "Hidden from registration"}{!allSignupsOpen ? " · All new sign-ups are currently paused." : ""}</p>
      )}
      <Button asChild variant="outline" size="sm"><Link to="/register">View registration <ArrowUpRight className="size-4" /></Link></Button>
    </AdminCard>
  );
}

function ActionCentre() {
  const query = useAdminQuery(() => admin.getOverview("30d"), []);
  if (query.loading && !query.data) return <AdminSkeleton rows={3} />;
  if (query.error && !query.data) {
    return <AdminError message={query.error} onRetry={query.refresh} />;
  }
  const items = query.data?.needsAttention ?? [];
  return (
    <AdminCard>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Needs attention</h2>
        <Button variant="outline" size="sm" onClick={query.refresh}>
          Refresh
        </Button>
      </div>
      {items.map((item) => (
        <Link
          key={item.key}
          to={item.href as never}
          className="flex items-center justify-between border-t border-ops-foreground/10 py-4"
        >
          <span>{item.label}</span>
          <span className="flex items-center gap-3 font-semibold">
            {item.count} <ArrowUpRight className="size-4 opacity-60" />
          </span>
        </Link>
      ))}
    </AdminCard>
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
  const [sendEmail, setSendEmail] = useState(false);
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
              " active users?" +
              (sendEmail ? " A branded email will also be queued for verified recipients with email updates enabled." : ""),
          )
        )
          return;
        setBusy(true);
        setNotice("");
        try {
          const r = await admin.announce(title, message, audience, sendEmail);
          setNotice(
            "Published to " + r.recipients + " users." +
              (sendEmail ? " Email jobs queued: " + (r.email_recipients ?? 0) + "." : "") +
              " Refresh history below.",
          );
          setTitle("");
          setMessage("");
          setSendEmail(false);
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
      <label className="flex items-start gap-3 rounded-lg border border-border p-3 text-sm">
        <input
          type="checkbox"
          className="mt-1 size-4 shrink-0 accent-primary"
          checked={sendEmail}
          disabled={busy}
          onChange={(e) => setSendEmail(e.target.checked)}
        />
        <span>
          <span className="block font-medium">Also email this important announcement</span>
          <span className="block text-xs text-muted-foreground mt-1">
            Only active users with verified email addresses and email updates enabled will receive it.
          </span>
        </span>
      </label>
      <Button type="submit" disabled={busy || !title.trim() || !message.trim()}>
        {busy ? "Publishing…" : "Publish announcement"}
      </Button>
      <p role="status">{notice}</p>
    </form>
  );
}
