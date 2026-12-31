import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Clock3, Eye, FileLock2, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/fanecto/page-header";
import { VerificationDocumentViewer } from "@/components/fanecto/verification-document-viewer";
import { RoleGate } from "@/components/layout/role-gate";
import { trustApi, documentLabels, trustStatusLabels, trustError, isHistoricalStudentReview, type QueueEntry, type TrustReview } from "@/api/services/trust";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/verification")({
  component: () => <RoleGate allow={["admin"]}><TrustQueue /></RoleGate>,
});

const statusFilters = [{ value: "pending", label: "Awaiting review" }, { value: "all", label: "All submissions" }, ...Object.entries(trustStatusLabels).filter(([s]) => s !== "pending").map(([value, label]) => ({ value, label }))];
const roles = [{ value: "all", label: "All roles" }, { value: "student", label: "Students / seekers (history)" }, { value: "landlord", label: "Landlords" }, { value: "agent", label: "Agents" }, { value: "inspector", label: "Inspectors" }];
const scopes = [{ value: "all", label: "All checks" }, { value: "identity", label: "Account identity" }, { value: "property", label: "Property authority" }];
const roleLabel = (role: string) => role === "seeker" ? "Apartment seeker" : role.charAt(0).toUpperCase() + role.slice(1);
const reviewTitle = (entry: QueueEntry) => entry.review.scope === "identity" ? "Account identity" : entry.property_title ?? "Property authority";
function statusTone(status: TrustReview["status"]) {
  return status === "approved" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" :
    status === "pending" || status === "needs_info" ? "bg-amber-500/10 text-amber-700 dark:text-amber-400" :
    "bg-destructive/10 text-destructive";
}
function ReviewStatus({ review }: { review: TrustReview }) {
  if (isHistoricalStudentReview(review.role)) return <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-muted-foreground"><Clock3 className="size-3.5" />Historical · no review required</span>;
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium", statusTone(review.status))}>
    {review.status === "approved" ? <CheckCircle2 className="size-3.5" /> : review.status === "pending" ? <Clock3 className="size-3.5" /> : <AlertCircle className="size-3.5" />}
    {trustStatusLabels[review.status]}
  </span>;
}

function TrustQueue() {
  const [filter, setFilter] = useState("pending");
  const [role, setRole] = useState("all");
  const [scope, setScope] = useState("all");
  const [page, setPage] = useState(0);
  const [revision, setRevision] = useState(0);
  const [rows, setRows] = useState<QueueEntry[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState("");
  const detail = useRef<HTMLElement>(null);
  const refresh = () => setRevision((n) => n + 1);
  useEffect(() => {
    const controller = new AbortController();
    setError(""); setRows(null);
    trustApi.queue(filter, page * 100, role, scope, controller.signal).then((data) => {
      if (controller.signal.aborted) return;
      if (!Array.isArray(data)) throw new Error("Unexpected verification queue response. Please refresh.");
      setRows(data);
      setSelected((old) => data.some((r) => r.review.id === old) ? old : null);
    }).catch((e) => { if (!controller.signal.aborted) setError(trustError(e, "load")); });
    return () => controller.abort();
  }, [filter, role, scope, page, revision]);
  const entry = rows?.find((r) => r.review.id === selected);
  function choose(id: string) {
    setSelected(id);
    if (window.matchMedia("(max-width: 1023px)").matches) requestAnimationFrame(() => detail.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  return <div className="space-y-5">
    <PageHeader title="Verifications" description="Review landlord, agent and inspector identity, property authority and training submissions." actions={<Button variant="outline" onClick={refresh} disabled={rows === null && !error}><RefreshCw className={cn("size-4", rows === null && !error && "animate-spin")} /> Refresh</Button>} />
    <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" /><div><p className="font-medium">Private evidence review</p><p className="mt-0.5 text-muted-foreground">Account and property approvals are independent of the Fanecto Verified badge. Student and apartment seeker submissions are historical and no longer require a decision.</p></div></div>
    <div className="grid grid-cols-1 gap-3 rounded-xl border bg-card p-3 sm:grid-cols-3">
      <Filter label="Status" options={statusFilters} value={filter} change={(v) => { setPage(0); setFilter(v); setSelected(null); }} />
      <Filter label="Account type" options={roles} value={role} change={(v) => { setPage(0); setRole(v); if (v === "student") setFilter("all"); setSelected(null); }} />
      <Filter label="Verification type" options={scopes} value={scope} change={(v) => { setPage(0); setScope(v); setSelected(null); }} />
    </div>
    {error ? <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm"><AlertCircle className="size-5 shrink-0 text-destructive" /><p className="min-w-0 flex-1">{error}</p><Button variant="outline" size="sm" onClick={refresh}>Retry</Button></div> :
      rows === null ? <div className="space-y-3" aria-busy="true" aria-label="Loading submissions">{[0,1,2].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-secondary" />)}</div> :
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section className="overflow-hidden rounded-2xl border bg-card">
          <div className="flex items-center justify-between border-b p-4"><h2 className="font-semibold">Review queue</h2><span className="text-xs text-muted-foreground">{rows.length} on this page</span></div>
          {rows.length === 0 ? <div className="px-4 py-12 text-center"><ShieldCheck className="mx-auto mb-3 size-8 text-primary" /><p className="font-medium">No matching submissions</p><p className="mt-1 text-sm text-muted-foreground">New applications will appear here.</p></div> :
            rows.map((r) => <button type="button" key={r.review.id} aria-pressed={selected === r.review.id} onClick={() => choose(r.review.id)} className={cn("flex w-full items-start gap-3 border-b p-4 text-left transition-colors last:border-0 hover:bg-secondary/50", selected === r.review.id && "bg-primary/5")}>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-primary">{(r.name || r.email || "U").slice(0,1).toUpperCase()}</span>
              <span className="min-w-0 flex-1 space-y-1"><span className="block truncate font-medium">{r.name || "Applicant"}</span><span className="block break-words text-xs text-muted-foreground">{roleLabel(r.review.role)} · {reviewTitle(r)}</span><ReviewStatus review={r.review} /></span>
              <ChevronRight className="mt-2 size-4 shrink-0 text-muted-foreground" />
            </button>)}
          <div className="flex justify-between gap-2 border-t p-3"><Button size="sm" variant="outline" disabled={page === 0} onClick={() => { setSelected(null); setPage((p) => p - 1); }}><ArrowLeft className="size-4" /> Previous</Button><span className="self-center text-xs text-muted-foreground">Page {page + 1}</span><Button size="sm" variant="outline" disabled={rows.length < 100} onClick={() => { setSelected(null); setPage((p) => p + 1); }}>Next <ArrowRight className="size-4" /></Button></div>
        </section>
        <section ref={detail} className="scroll-mt-24 rounded-2xl border bg-card">
          {entry ? <ReviewCard key={entry.review.id + ":" + entry.review.revision} entry={entry} refresh={refresh} /> : <div className="p-8 text-center"><FileLock2 className="mx-auto mb-3 size-8 text-muted-foreground" /><p className="font-medium">Select a submission</p><p className="mt-1 text-sm text-muted-foreground">Review the applicant's evidence and record a decision.</p></div>}
        </section>
      </div>}
  </div>;
}

function Filter({ label, options, value, change }: { label: string; options: { value: string; label: string }[]; value: string; change: (v: string) => void }) {
  return <label className="block min-w-0 space-y-1 text-xs font-medium text-muted-foreground">{label}<select className="h-11 w-full rounded-lg border bg-background px-3 text-sm text-foreground" value={value} onChange={(e) => change(e.target.value)}>{options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
}

function ReviewCard({ entry, refresh }: { entry: QueueEntry; refresh: () => void }) {
  const r = entry.review;
  const [reason, setReason] = useState("");
  const [training, setTraining] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [previewKind, setPreviewKind] = useState<string | null>(null);
  const isInspector = r.role === "inspector" && r.scope === "identity";
  const historical = isHistoricalStudentReview(r.role);
  const decide = async (action: string) => {
    if (action !== "approve" && !reason.trim()) return;
    if (action === "approve" && (!confirmed || (isInspector && !training))) return;
    setBusy(true);
    try { await trustApi.decide(r, action, reason, training); toast.success("Decision recorded"); refresh(); }
    catch (e) { toast.error(trustError(e, "review")); }
    finally { setBusy(false); }
  };
  return <div>
    <div className="space-y-2 border-b p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">{entry.name || "Applicant"}</h2><ReviewStatus review={r} /></div>
      <p className="break-all text-sm text-muted-foreground">{entry.email}</p>
      <p className="text-sm font-medium">{roleLabel(r.role)} · {reviewTitle(entry)}</p>
      <p className="text-xs text-muted-foreground">{r.submitted_at ? new Date(r.submitted_at).toLocaleString() : "Submission date unavailable"} · Revision {r.revision}</p>
      {typeof r.business_registered === "boolean" && <p className="text-xs text-muted-foreground">Registered business: {r.business_registered ? "Yes" : "No"}</p>}
    </div>
    <div className="space-y-4 p-4 sm:p-5">
      {historical ? <div className="rounded-xl border bg-secondary/30 p-4 text-sm"><p className="font-medium">Historical review</p><p className="mt-1 text-muted-foreground">Previous status: {trustStatusLabels[r.status]}. This role no longer requires a document check. The record is retained for audit and retention purposes; routine document access and decisions are closed.</p></div> : <><div className="space-y-2"><h3 className="text-sm font-semibold">Submitted evidence</h3>{r.documents.map((kind) => <Button key={kind} variant="outline" aria-pressed={previewKind === kind} className={cn("h-auto min-h-12 w-full justify-between gap-3 whitespace-normal text-left", previewKind === kind && "border-primary bg-primary/5")} onClick={() => setPreviewKind((current) => current === kind ? null : kind)}><FileLock2 className="size-4 shrink-0 text-primary" /><span className="min-w-0 flex-1 break-words">{documentLabels[kind] ?? kind}</span><span className="flex shrink-0 items-center gap-1 text-xs"><Eye className="size-4" />{previewKind === kind ? "Viewing" : "Preview"}</span></Button>)}</div>
      {previewKind && <VerificationDocumentViewer key={r.id + ":" + r.revision + ":" + previewKind} review={r} kind={previewKind} onClose={() => setPreviewKind(null)} />}</>}
      {r.reason && <div className="rounded-lg bg-secondary/60 p-3 text-sm"><p className="font-medium">Previous decision note</p><p className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">{r.reason}</p></div>}
      {!historical && ["pending", "approved"].includes(r.status) && <fieldset disabled={busy} className="space-y-3 border-t pt-4">
        <h3 className="font-semibold">Record a decision</h3>
        {r.status === "pending" && <label className="flex items-start gap-2.5 text-sm leading-relaxed"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-1 size-4 shrink-0 accent-primary" />I have reviewed every required document and confirmed that it supports this submission.</label>}
        {r.status === "pending" && isInspector && <label className="flex items-start gap-2.5 text-sm"><input type="checkbox" checked={training} onChange={(e) => setTraining(e.target.checked)} className="mt-1 size-4 shrink-0 accent-primary" />Inspector onboarding and training are complete.</label>}
        <label className="block text-sm font-medium">Reason or instructions<textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} className="mt-1 min-h-24 w-full rounded-xl border bg-background p-3 text-sm font-normal text-foreground" placeholder="Required for rejection, more information or withdrawal. Do not include ID numbers." /></label>
        <div className="flex flex-wrap gap-2">{r.status === "pending" ? <><Button disabled={busy || !confirmed || (isInspector && !training)} onClick={() => void decide("approve")}><CheckCircle2 className="size-4" /> Approve</Button><Button variant="outline" disabled={busy || !reason.trim()} onClick={() => void decide("needs_info")}>Request information</Button><Button variant="destructive" disabled={busy || !reason.trim()} onClick={() => void decide("reject")}>Reject</Button></> : <Button variant="destructive" disabled={busy || !reason.trim()} onClick={() => void decide("revoke")}>Withdraw approval</Button>}</div>
      </fieldset>}
    </div>
  </div>;
}
