import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import * as admin from "@/api/services/admin";
import {
  AdminRecordCard,
  actionLabel,
} from "@/components/fanecto/admin-record-card";
import { presentAdminCard, humanizeRole, humanizeStatus } from "@/lib/fanecto/admin-display";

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
export function Queue({ kind, focusId }: { kind: Kind; focusId?: string }) {
  const [page, go] = useState(0),
    [q, search] = useState(focusId ?? ""),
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
  useEffect(() => {
    if (focusId) search(focusId);
  }, [focusId]);
  useEffect(() => {
    if (!focusId || !data) return;
    const node = window.document.getElementById(`admin-record-${focusId}`);
    node?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusId, data]);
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
      toast.success("Decision saved and logged.");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unable to confirm this change.";
      tell(message);
      toast.error(message);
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
          className="min-w-0 grow rounded-lg border bg-transparent p-2 text-ops-foreground"
          placeholder="Search by name, email, title or ID"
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
                {humanizeRole(r)}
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
                {humanizeStatus(s)}
              </option>
            ))}
          </select>
        </div>
      )}
      <p role="status" className="text-sm text-ops-muted">
        {notice || error || (!data ? "Loading records…" : "")}
      </p>
      {error ? (
        <Button variant="outline" size="sm" onClick={() => refresh((x) => x + 1)}>
          Retry
        </Button>
      ) : null}
      {!data && !error ? (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 bg-ops-foreground/10" />
          ))}
        </div>
      ) : null}
      {data && !data.items.length ? (
        <div className="surface-ops border border-dashed border-ops-foreground/15 p-6">
          <p className="font-medium">No matching records</p>
          <p className="mt-1 text-sm text-ops-muted">
            Try another search or clear the filters.
          </p>
        </div>
      ) : null}
      <div className="space-y-2">
        {data?.items.map((r) => (
          <article
            key={r.id}
            id={`admin-record-${r.id}`}
            className={`surface-ops space-y-3 p-4 text-sm [overflow-wrap:anywhere] ${
              focusId && r.id === focusId ? "ring-2 ring-primary/60" : ""
            }`}
          >
            <AdminRecordCard kind={kind} record={r} />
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
            <div className="flex flex-wrap gap-2">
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
                  onClick={() => {
                    setReason("");
                    choose({
                      id: r.id,
                      action,
                      name: presentAdminCard(kind, r).actionName,
                    });
                  }}
                >
                  {actionLabel(kind, action)}
                </Button>
              ))}
            </div>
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
            <DialogTitle>{actionLabel(kind, decision?.action || "")}</DialogTitle>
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
