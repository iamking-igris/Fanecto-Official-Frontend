import { useState, useEffect } from "react";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import * as admin from "@/api/services/admin";

export const queues = {
  people: "People & badges",
  users: "User directory",
  identity: "Identity review",
  badges: "Professional trust badges",
  agents: "Registered agents",
  admins: "Administrator directory",
  suspended: "Restricted accounts",
  communications: "Conversation records",
  announcements: "Announcement history",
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
export type Kind = keyof typeof queues;
export function Queue({ kind }: { kind: Kind }) {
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
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [reason, setReason] = useState("");
  const [document, setDocument] = useState<{ id: string; url: string }>();
  useEffect(() => {
    let active = true;
    set(undefined);
    fail("");
    const timer = setTimeout(() => {
      admin
        .records(kind, page, q, role, status)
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
  }, [kind, page, q, revision, role, status]);
  async function save(reason: string) {
    if (!decision || busy) return;
    const { id, action } = decision;
    lock(true);
    tell("");
    try {
      await admin.decide(kind, id, action, reason);
      choose(undefined);
      setReason("");
      tell("Decision saved and logged.");
    } catch (e) {
      tell(e instanceof Error ? e.message : "Unable to confirm this change.");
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
      {["users", "identity", "badges", "agents", "suspended"].includes(
        kind,
      ) && (
        <div className="flex flex-wrap gap-2 text-sm">
          <select
            aria-label="Filter by role"
            className="min-w-0 rounded-lg border bg-background p-2 text-foreground"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              go(0);
            }}
          >
            <option value="">All roles</option>
            {(kind === "agents"
              ? ["agent"]
              : kind === "badges"
                ? ["landlord", "agent", "inspector"]
                : [
                    "student",
                    "seeker",
                    "landlord",
                    "agent",
                    "inspector",
                    "admin",
                  ]
            ).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            className="min-w-0 rounded-lg border bg-background p-2 text-foreground"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              go(0);
            }}
          >
            <option value="">All statuses</option>
            {(kind === "identity"
              ? ["pending", "verified", "rejected"]
              : ["active", "restricted", "suspended"]
            ).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}
      <p role="status">
        {notice ||
          error ||
          (!data ? "Loading…" : data.items.length ? "" : "No matching records")}
      </p>
      {error && notice && <p role="alert">{error}</p>}
      <div className="space-y-2">
        {data?.items.map((r) => (
          <article
            key={r.id}
            className="surface-ops space-y-3 p-4 text-sm [overflow-wrap:anywhere]"
          >
            <div className="flex flex-wrap justify-between gap-2">
              <strong className="flex min-w-0 items-center gap-1.5">
                <span className="min-w-0 break-words">{String(
                  r.fields.display_name ||
                    r.fields.title ||
                    r.fields.subject ||
                    r.fields.action ||
                    r.id,
                )}</span>
                {(r.fields.role === "agent" || r.fields.role === "landlord" || r.fields.role === "inspector") && <FanectoVerifiedBadge user={{role: r.fields.role, fanectoVerified: r.fields.fanecto_verified === true}} compact />}
              </strong>
              <time>{new Date(r.date).toLocaleString("en-NG")}</time>
            </div>
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries({ ...r.fields, id: r.id })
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
            {kind === "identity" && r.fields.document_on_file && (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={async () => {
                    lock(true);
                    try {
                      setDocument({
                        id: r.id,
                        url: (await admin.identityDocument(r.id)).url,
                      });
                    } catch (e) {
                      tell(
                        e instanceof Error
                          ? e.message
                          : "Unable to access document",
                      );
                    } finally {
                      lock(false);
                    }
                  }}
                >
                  Request private document link
                </Button>
                {document?.id === r.id && (
                  <a
                    href={document.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    Open temporary document link
                  </a>
                )}
              </div>
            )}
            {r.actions.map((action) => (
              <Button
                key={action}
                disabled={
                  busy ||
                  (kind === "identity" &&
                    action === "approve" &&
                    document?.id !== r.id)
                }
                size="sm"
                className="mr-2 capitalize"
                onClick={() => {
                  setReason("");
                  choose({
                    id: r.id,
                    action,
                    name: String(
                      r.fields.display_name || r.fields.title || r.id,
                    ),
                  });
                }}
              >
                {action}
                {["people", "badges"].includes(kind) ? " Fanecto Verified" : ""}
              </Button>
            ))}
          </article>
        ))}
      </div>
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
      <Dialog
        open={!!decision}
        onOpenChange={(v) => {
          if (!v && !busy) choose(undefined);
        }}
      >
        <DialogContent className="text-foreground">
          <DialogHeader>
            <DialogTitle className="capitalize">{decision?.action}</DialogTitle>
            <DialogDescription>
              Record your reason for this decision on {decision?.name}. It will
              be audited.
            </DialogDescription>
          </DialogHeader>
          <textarea
            aria-label="Decision reason"
            className="min-h-24 w-full rounded-lg border bg-background p-3"
            value={reason}
            maxLength={500}
            onChange={(e) => setReason(e.target.value)}
          />
          <DialogFooter>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => choose(undefined)}
            >
              Cancel
            </Button>
            <Button
              disabled={busy || !reason.trim()}
              onClick={() => void save(reason.trim())}
            >
              {busy ? "Saving…" : "Confirm decision"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
