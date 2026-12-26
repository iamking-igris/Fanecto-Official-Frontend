import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  addAdminDisputeNote,
  assignAdminDispute,
  getAdminDispute,
  listAdmins,
  messageAdminDispute,
  resolveAdminDispute,
  setAdminDisputeStatus,
} from "@/api/services/admin";
import { PersonChip } from "@/components/fanecto/admin-record-card";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatAdminDateTime } from "@/lib/fanecto/admin-display";
import { adminUserHref } from "@/lib/fanecto/admin-links";
import {
  DISPUTE_OUTCOMES,
  DISPUTE_PRIORITIES,
  DISPUTE_STATUSES,
  buildResolvePayload,
  humanizeDisputeLabel,
  isInternalNote,
  summarizeResolveActions,
  validateResolveDraft,
  type DisputeDetail,
  type DisputeUserCard,
  type ResolveDraft,
} from "@/lib/fanecto/disputes";
import { useFanecto } from "@/lib/fanecto/store";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { cn } from "@/lib/utils";

function toChip(person: DisputeUserCard) {
  return {
    id: person.id,
    name: person.name,
    email: person.email,
    role: person.role,
    avatar_url: person.avatarUrl,
  };
}

export function AdminDisputeDetailPage({ disputeId }: { disputeId: string }) {
  const query = useAdminQuery(() => getAdminDispute(disputeId), [disputeId]);
  const admins = useAdminQuery(() => listAdmins(), []);
  const data = query.data;
  const [composer, setComposer] = useState("");
  const [mode, setMode] = useState<"both" | "opener" | "against" | "note">("both");
  const [busy, setBusy] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [draft, setDraft] = useState<ResolveDraft>({
    outcome: "",
    summary: "",
    refundAmount: "",
    suspendHours: "",
  });

  const paymentId = data?.paymentId || data?.linked.find((item) => item.kind === "payment")?.id;
  const reviewId = data?.reviewId || data?.linked.find((item) => item.kind === "review")?.id;
  const propertyId = data?.property?.id || data?.linked.find((item) => item.kind === "property")?.id;

  async function refreshAfter(promise: Promise<DisputeDetail>, ok: string) {
    setBusy(true);
    try {
      const next = await promise;
      query.setData(next.id ? next : await getAdminDispute(disputeId));
      void useFanecto.getState().loadBadges({ force: true });
      toast.success(ok);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update this case");
      query.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title={data?.subject || "Dispute"}
        description="Review the parties, evidence and timeline, then resolve the case."
        crumbs={[
          { label: "Control Centre", to: "/admin" },
          { label: "Disputes & Reports", to: "/admin/disputes" },
          { label: data?.subject || "Case" },
        ]}
        backTo="/admin/disputes"
        backLabel="Disputes"
        onRefresh={query.refresh}
        refreshing={query.loading}
      />
      {query.loading && !data ? <AdminSkeleton /> : null}
      {query.error && !data ? <AdminError message={query.error} onRetry={query.refresh} /> : null}
      {data ? (
        <>
          <AdminCard className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{humanizeDisputeLabel(data.status)}</Badge>
              <Badge variant="outline">{humanizeDisputeLabel(data.priority)}</Badge>
              <Badge variant="outline">{humanizeDisputeLabel(data.type)}</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <label className="text-sm">
                Status
                <select
                  className="mt-1 w-full rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
                  value={data.status}
                  disabled={busy}
                  onChange={(e) =>
                    void refreshAfter(
                      setAdminDisputeStatus(disputeId, { status: e.target.value }),
                      "Status updated",
                    )
                  }
                >
                  {DISPUTE_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {humanizeDisputeLabel(item)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                Priority
                <select
                  className="mt-1 w-full rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
                  value={data.priority}
                  disabled={busy}
                  onChange={(e) =>
                    void refreshAfter(
                      setAdminDisputeStatus(disputeId, {
                        status: data.status,
                        priority: e.target.value,
                      }),
                      "Priority updated",
                    )
                  }
                >
                  {DISPUTE_PRIORITIES.map((item) => (
                    <option key={item} value={item}>
                      {humanizeDisputeLabel(item)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                Assignee
                <select
                  className="mt-1 w-full rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
                  value={data.assignedTo?.id ?? ""}
                  disabled={busy}
                  onChange={(e) =>
                    void refreshAfter(
                      assignAdminDispute(disputeId, e.target.value || null),
                      "Assignee updated",
                    )
                  }
                >
                  <option value="">Unassigned</option>
                  {(admins.data ?? []).map((admin) => (
                    <option key={admin.id} value={admin.id}>
                      {admin.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="whitespace-pre-wrap text-sm">{data.description || "No description."}</p>
            <div className="flex flex-wrap gap-2">
              {data.openedBy ? (
                adminUserHref(data.openedBy.id) ? (
                  <Link to={adminUserHref(data.openedBy.id) as never}>
                    <PersonChip person={toChip(data.openedBy)} label="Opened by" />
                  </Link>
                ) : (
                  <PersonChip person={toChip(data.openedBy)} label="Opened by" />
                )
              ) : null}
              {data.against ? (
                adminUserHref(data.against.id) ? (
                  <Link to={adminUserHref(data.against.id) as never}>
                    <PersonChip person={toChip(data.against)} label="Against" />
                  </Link>
                ) : (
                  <PersonChip person={toChip(data.against)} label="Against" />
                )
              ) : null}
            </div>
          </AdminCard>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {data.linked.map((record) => (
              <AdminCard key={`${record.kind}-${record.id}`}>
                <p className="text-xs uppercase tracking-wider text-ops-muted">{record.kind}</p>
                <p className="mt-1 font-medium">{record.title}</p>
                {record.href ? (
                  <Link to={record.href as never} className="mt-2 inline-block text-sm text-ops-accent">
                    Open record
                  </Link>
                ) : null}
              </AdminCard>
            ))}
          </div>

          <AdminCard>
            <h2 className="mb-3 text-lg font-semibold">Evidence</h2>
            {data.evidence.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.evidence.map((file) =>
                  file.image ? (
                    <button
                      key={file.url}
                      type="button"
                      onClick={() => setLightbox(file.url)}
                      className="overflow-hidden rounded-xl border border-ops-foreground/10"
                    >
                      <img src={file.url} alt={file.name} className="h-36 w-full object-cover" />
                    </button>
                  ) : (
                    <a
                      key={file.url}
                      href={file.url}
                      download
                      className="rounded-xl border border-ops-foreground/10 px-3 py-4 text-sm underline"
                    >
                      Download {file.name}
                    </a>
                  ),
                )}
              </div>
            ) : (
              <AdminEmpty title="No evidence" body="The opener did not attach files." />
            )}
          </AdminCard>

          <AdminCard className="space-y-3">
            <h2 className="text-lg font-semibold">Timeline</h2>
            {data.timeline.length ? (
              data.timeline.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-sm",
                    isInternalNote(item)
                      ? "border-amber-400/30 bg-amber-500/10"
                      : "border-ops-foreground/10",
                  )}
                >
                  <div className="flex flex-wrap justify-between gap-2 text-xs text-ops-muted">
                    <span>
                      {item.author?.name || "System"} · {humanizeDisputeLabel(item.kind)}
                    </span>
                    <time>{formatAdminDateTime(item.createdAt)}</time>
                  </div>
                  {isInternalNote(item) ? (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-ops-warning">
                      Only admins see this
                    </p>
                  ) : null}
                  <p className="mt-1 whitespace-pre-wrap">{item.body || "—"}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-ops-muted">No messages yet.</p>
            )}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["both", "Message both"],
                  ["opener", "Message opener"],
                  ["against", "Message other party"],
                  ["note", "Internal note"],
                ] as const
              ).map(([value, label]) => (
                <Button
                  key={value}
                  size="sm"
                  variant={mode === value ? "default" : "outline"}
                  onClick={() => setMode(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <Textarea
              value={composer}
              onChange={(e) => setComposer(e.target.value)}
              rows={4}
              placeholder={mode === "note" ? "Internal note…" : "Write a message…"}
            />
            <Button
              disabled={busy || !composer.trim()}
              onClick={() => {
                const body = composer.trim();
                const request =
                  mode === "note"
                    ? addAdminDisputeNote(disputeId, body)
                    : messageAdminDispute(disputeId, body, mode);
                void refreshAfter(request, mode === "note" ? "Note added" : "Message sent").then(
                  () => setComposer(""),
                );
              }}
            >
              Send
            </Button>
          </AdminCard>

          <AdminCard className="space-y-3">
            <h2 className="text-lg font-semibold">Resolve</h2>
            {data.resolution ? (
              <p className="text-sm">
                {humanizeDisputeLabel(data.resolution.outcome)} · {data.resolution.summary}
              </p>
            ) : (
              <Button onClick={() => setResolveOpen(true)}>Open resolve panel</Button>
            )}
          </AdminCard>
        </>
      ) : null}

      <Dialog open={Boolean(lightbox)} onOpenChange={() => setLightbox(null)}>
        <DialogContent className="max-w-4xl border-0 bg-black p-2">
          <DialogHeader className="sr-only">
            <DialogTitle>Evidence</DialogTitle>
          </DialogHeader>
          {lightbox ? <img src={lightbox} alt="" className="max-h-[80dvh] w-full object-contain" /> : null}
        </DialogContent>
      </Dialog>

      <Dialog open={resolveOpen} onOpenChange={setResolveOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto text-foreground">
          <DialogHeader>
            <DialogTitle>Resolve case</DialogTitle>
            <DialogDescription>Choose an outcome and any follow-up actions.</DialogDescription>
          </DialogHeader>
          <label className="block text-sm">
            Outcome
            <select
              className="mt-1 w-full rounded-md border p-2"
              value={draft.outcome}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, outcome: e.target.value as ResolveDraft["outcome"] }))
              }
            >
              <option value="">Select outcome</option>
              {DISPUTE_OUTCOMES.map((item) => (
                <option key={item} value={item}>
                  {humanizeDisputeLabel(item)}
                </option>
              ))}
            </select>
          </label>
          <Textarea
            value={draft.summary}
            onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))}
            placeholder="Required summary"
            rows={4}
          />
          {paymentId ? (
            <label className="block text-sm">
              Refund amount
              <Input
                type="number"
                value={draft.refundAmount}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    refundPaymentId: paymentId,
                    refundAmount: e.target.value === "" ? "" : Number(e.target.value),
                  }))
                }
              />
            </label>
          ) : null}
          {data?.against?.id ? (
            <label className="block text-sm">
              Suspend other party (hours)
              <Input
                type="number"
                value={draft.suspendHours}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    suspendUserId: data.against?.id,
                    suspendHours: e.target.value === "" ? "" : Number(e.target.value),
                  }))
                }
              />
            </label>
          ) : null}
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(draft.banUserId)}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  banUserId: e.target.checked ? data?.against?.id : undefined,
                }))
              }
            />
            Ban the other party
          </label>
          {reviewId ? (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(draft.hideReviewId)}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    hideReviewId: e.target.checked ? reviewId : undefined,
                  }))
                }
              />
              Hide the linked review
            </label>
          ) : null}
          {propertyId ? (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(draft.unpublishPropertyId)}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    unpublishPropertyId: e.target.checked ? propertyId : undefined,
                  }))
                }
              />
              Unpublish the listing
            </label>
          ) : null}
          <DialogFooter>
            <Button variant="outline" onClick={() => setResolveOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                const error = validateResolveDraft(draft);
                if (error) {
                  toast.error(error);
                  return;
                }
                setConfirmOpen(true);
              }}
            >
              Review actions
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="text-foreground">
          <DialogHeader>
            <DialogTitle>Confirm resolution</DialogTitle>
            <DialogDescription>Every action below will be applied and audited.</DialogDescription>
          </DialogHeader>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {summarizeResolveActions(draft).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Back
            </Button>
            <Button
              disabled={busy}
              onClick={() => {
                void refreshAfter(
                  resolveAdminDispute(disputeId, buildResolvePayload(draft)),
                  "Case resolved",
                ).then(() => {
                  setConfirmOpen(false);
                  setResolveOpen(false);
                });
              }}
            >
              Submit resolution
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
