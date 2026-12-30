import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/fanecto/page-header";
import { trustApi, documentLabels, trustStatusLabels, type QueueEntry } from "@/api/services/trust";

export const Route = createFileRoute("/admin/verification")({ component: TrustQueue });

function TrustQueue() {
  const [filter, setFilter] = useState("pending");
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<QueueEntry[] | null>(null);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    setError(""); setRows(null);
    try { setRows(await trustApi.queue(filter, page * 100)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load submissions."); }
  }, [filter, page]);
  useEffect(() => { void refresh(); }, [refresh]);
  return <div className="space-y-6">
    <PageHeader title="Identity & property verification" description="Review private evidence and make role-specific trust decisions. Fanecto Verified remains separate." />
    <div className="flex flex-wrap items-center gap-2">
      <select aria-label="Filter verification queue" className="h-10 rounded-lg border bg-background px-3 text-foreground text-sm" value={filter} onChange={(e) => { setPage(0); setFilter(e.target.value); }}>
        <option value="pending">Awaiting review</option><option value="all">All submissions</option>{Object.entries(trustStatusLabels).filter(([s]) => s !== "pending").map(([s,label]) => <option key={s} value={s}>{label}</option>)}
      </select>
      <Button variant="outline" onClick={refresh} className="gap-2"><RefreshCw className="size-4" /> Refresh</Button>
    </div>
    {error ? <p role="alert" className="rounded-xl border p-4 text-sm">{error}</p> : rows === null ? <p className="text-sm">Loading submissions…</p> : rows.length === 0 ? <div className="rounded-2xl border p-8 text-center"><ShieldCheck className="mx-auto mb-3 size-8 text-primary" /><p className="font-medium">No submissions in this queue</p><p className="mt-1 text-sm opacity-70">New applications will appear here.</p></div> : <div className="grid gap-4 xl:grid-cols-2">{rows.map((entry) => <ReviewCard key={entry.review.id + ":" + entry.review.revision} entry={entry} refresh={refresh} />)}</div>}
    <div className="flex gap-2"><Button variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button><Button variant="outline" disabled={!rows || rows.length < 100} onClick={() => setPage(page + 1)}>Next</Button></div>
  </div>;
}

function ReviewCard({ entry, refresh }: { entry: QueueEntry; refresh: () => Promise<void> }) {
  const r = entry.review;
  const [reason, setReason] = useState("");
  const [training, setTraining] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const isInspector = r.role === "inspector" && r.scope === "identity";
  const decide = async (action: string) => {
    if (action !== "approve" && !reason.trim()) { toast.error("Enter a reason for the applicant."); return; }
    setBusy(true);
    try { await trustApi.decide(r, action, reason, training); toast.success("Decision recorded"); await refresh(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Unable to save decision"); }
    finally { setBusy(false); }
  };
  return <section className="space-y-4 rounded-2xl border bg-card p-5 text-card-foreground">
    <div className="flex flex-wrap justify-between gap-2"><div><h2 className="font-semibold">{entry.name}</h2><p className="text-xs text-muted-foreground break-all">{entry.email}</p></div><span className="h-fit rounded-full bg-secondary px-2.5 py-1 text-xs font-medium capitalize">{r.role} · {trustStatusLabels[r.status]}</span></div>
    <div className="text-sm"><p className="font-medium">{r.scope === "identity" ? "Account identity" : entry.property_title ?? "Property authority"}</p><p className="text-xs text-muted-foreground">{new Date(r.submitted_at).toLocaleString()} · Revision {r.revision}</p>{r.business_registered !== null && <p className="mt-1">Registered business: {r.business_registered ? "Yes" : "No"}</p>}</div>
    <div className="space-y-2">{r.documents.map((kind) => <Button key={kind} variant="outline" className="w-full justify-between whitespace-normal text-left h-auto py-2 gap-2" onClick={async () => {
      const tab = window.open("about:blank", "_blank");
      if (!tab) { toast.error("Allow pop-ups to open the private document."); return; }
      tab.opener = null;
      try { const { url } = await trustApi.document(r.id, kind); tab.location.replace(url); }
      catch (e) { tab.close(); toast.error(e instanceof Error ? e.message : "Document unavailable"); }
    }}>{documentLabels[kind] ?? kind}<ExternalLink className="size-4 shrink-0" /></Button>)}</div>
    {r.reason && <p className="rounded-lg bg-secondary p-3 text-sm">{r.reason}</p>}
    {["pending", "approved"].includes(r.status) && <div className="space-y-3 border-t pt-3">
      {r.status === "pending" && <label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="accent-primary" />I have inspected every required document and confirmed that it supports this submission.</label>}
      {r.status === "pending" && isInspector && <label className="flex gap-2 text-sm"><input type="checkbox" checked={training} onChange={(e) => setTraining(e.target.checked)} className="accent-primary" />Inspector onboarding and training have been completed.</label>}
      <label className="block text-sm">Reason / applicant instructions<textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={1000} className="mt-1 min-h-20 w-full rounded-lg border bg-background p-2 text-foreground" placeholder="Required for rejection, more information or revocation. Do not include ID numbers." /></label>
      <div className="flex flex-wrap gap-2">{r.status === "pending" ? <><Button disabled={busy || !confirmed || (isInspector && !training)} onClick={() => void decide("approve")}>Approve</Button><Button variant="outline" disabled={busy || !reason.trim()} onClick={() => void decide("needs_info")}>Request information</Button><Button variant="destructive" disabled={busy || !reason.trim()} onClick={() => void decide("reject")}>Reject</Button></> : <Button variant="destructive" disabled={busy || !reason.trim()} onClick={() => void decide("revoke")}>Withdraw approval</Button>}</div>
    </div>}
  </section>;
}
