import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Building2, CheckCircle2, ChevronRight, Clock3, FileCheck2, FileLock2, FileText, IdCard, LockKeyhole, RefreshCw, ShieldCheck, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { SettingsBack } from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { trustApi, documentLabels, trustStatusLabels, trustError, verificationAccept, verificationMime, requiresManualVerification, type TrustReview, type TrustState } from "@/api/services/trust";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { fetchMe } from "@/api/services/auth";
import { cn } from "@/lib/utils";

function Status({ review }: { review?: TrustReview }) {
  const status = review?.status;
  const Icon = status === "approved" ? CheckCircle2 : status === "pending" ? Clock3 : status ? AlertCircle : Clock3;
  return <span className={cn("inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
    status === "approved" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" :
    status === "pending" || status === "needs_info" ? "bg-amber-500/10 text-amber-700 dark:text-amber-400" :
    status === "rejected" || status === "revoked" ? "bg-destructive/10 text-destructive" : "bg-secondary text-muted-foreground")}>
    <Icon className="size-3.5 shrink-0" />{status ? trustStatusLabels[status] : "Not submitted"}
  </span>;
}

export function VerificationPanel({ settingsBack = false }: { settingsBack?: boolean }) {
  const user = useCurrentFanectoUser();
  const [data, setData] = useState<TrustState | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [scope, setScope] = useState("identity");
  const formRef = useRef<HTMLElement>(null);
  const refresh = useCallback(async () => {
    if (!user?.id || !requiresManualVerification(user.role)) return;
    setLoading(true); setError("");
    try {
      const state = await trustApi.mine();
      if (useFanecto.getState().sessionUserId !== user.id) return;
      setData(state);
      setScope((s) => s === "identity" || state.properties.some((p) => p.id === s) ? s : "identity");
      // Updating the shell badge is useful, but an unrelated profile fetch
      // must not replace a successful verification response with an error.
      try {
        const fresh = await fetchMe();
        if (useFanecto.getState().sessionUserId === fresh.id) useFanecto.getState().setSessionUser(fresh);
      } catch { /* the verification response remains valid */ }
    } catch (e) {
      if (useFanecto.getState().sessionUserId === user.id) setError(trustError(e, "load"));
    } finally { setLoading(false); }
  }, [user?.id, user?.role]);
  useEffect(() => { setData(null); setScope("identity"); void refresh(); }, [refresh]);
  if (!user) return null;
  if (user.role === "admin") return <div className="space-y-4"><PageHeader title="Verification" /><Button asChild><Link to="/admin/verification">Open review queue <ArrowRight className="size-4" /></Link></Button></div>;
  const provider = ["landlord", "agent"].includes(user.role);
  if (!requiresManualVerification(user.role)) return <div className="mx-auto max-w-xl space-y-4">
    {settingsBack && <SettingsBack />}
    <PageHeader title="Trust & verification" />
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="mb-3 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="size-6" /></div>
      <h2 className="font-semibold">No document verification required</h2>
      <p className="mt-2 text-sm text-muted-foreground">Students and apartment seekers do not need to submit identity documents for routine Fanecto account review. Your account security settings remain available.</p>
      <p className="mt-2 text-sm text-muted-foreground">If you are under 18, involve your parent or guardian in any arrangement that requires their authorisation. <Link to="/support" className="font-medium text-primary underline">Contact support</Link> for help.</p>
      <Button asChild variant="outline" className="mt-4"><Link to="/settings/security">Account security</Link></Button>
    </section>
  </div>;
  const identityReview = data?.reviews.find((r) => r.scope === "identity");
  const review = data?.reviews.find((r) => r.scope === scope);
  const property = data?.properties.find((p) => p.id === scope);
  const allChecks = data ? [identityReview, ...data.properties.map((p) => data.reviews.find((r) => r.scope === p.id))] : [];
  const completed = allChecks.filter((r) => r?.status === "approved").length;
  const title = scope === "identity" ? "Identity verification" : property?.title ?? "Property authority";
  const select = (id: string) => {
    setScope(id);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) {
      requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  };
  return <div className="mx-auto max-w-5xl space-y-5">
    {settingsBack && <SettingsBack />}
    <PageHeader title="Trust & verification" description="Submit your documents, complete your checks and track your review." actions={<Button variant="outline" size="sm" disabled={loading} onClick={() => void refresh()}><RefreshCw className={cn("size-4", loading && "animate-spin")} /> Refresh</Button>} />
    {error && <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm"><AlertCircle className="size-5 shrink-0 text-destructive" /><p className="min-w-0 flex-1">{error}</p><Button variant="outline" size="sm" onClick={() => void refresh()}>Retry</Button></div>}
    {!data ? !error && <div className="space-y-3" aria-label="Loading verification" aria-busy="true"><div className="h-28 animate-pulse rounded-2xl bg-secondary" /><div className="h-44 animate-pulse rounded-2xl bg-secondary" /></div> : <>
      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><ShieldCheck className="size-6" /></div>
          <div className="min-w-0 flex-1"><p className="font-semibold">Your verification progress</p><p className="text-sm text-muted-foreground">{completed} of {allChecks.length} checks approved</p></div>
          <span className="text-lg font-semibold tabular-nums">{Math.round(completed / Math.max(1, allChecks.length) * 100)}%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-border" role="progressbar" aria-label="Verification completion" aria-valuemin={0} aria-valuemax={allChecks.length} aria-valuenow={completed}><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${completed / Math.max(1, allChecks.length) * 100}%` }} /></div>
      </section>
      <div className="grid gap-4 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-start">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">Required checks</h2>
          <CheckCard icon={IdCard} title="Identity verification" description={user.role === "inspector" ? "Identity, onboarding and training" : "Confirm who you are"} review={identityReview} selected={scope === "identity"} onClick={() => select("identity")} />
          {provider && <>
            <h3 className="pt-1 text-sm font-semibold">Property authority</h3>
            <p className="text-xs leading-relaxed text-muted-foreground">{user.role === "agent" ? "Verify your own listings here. Landlords verify the properties they assign to you." : "Each property needs its own approval before publishing."}</p>
            {data.properties.length ? data.properties.map((p) => <CheckCard key={p.id} icon={Building2} title={p.title || "Untitled property"} description="Ownership or management authority" review={data.reviews.find((r) => r.scope === p.id)} selected={scope === p.id} onClick={() => select(p.id)} />) : <div className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Create a property draft first. Its authority check will appear here.</div>}
          </>}
          <div className="flex items-start gap-2.5 rounded-xl border bg-card p-3.5 text-xs leading-relaxed text-muted-foreground"><LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" /><p>Documents are private and reserved for authorised review. Approval is not an official guarantee of identity or legal title.</p></div>
        </section>
        <section ref={formRef} className="scroll-mt-24 overflow-hidden rounded-2xl border bg-card">
          <div className="space-y-2 border-b p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="min-w-0 break-words text-lg font-semibold">{title}</h2><Status review={review} /></div>
            <p className="text-sm text-muted-foreground">{scope === "identity" ? "Complete your account identity check." : "Submit evidence that authorises you to list this property."}</p>
          </div>
          <div className="space-y-4 p-4 sm:p-5">
            {review?.reason && <div className="rounded-xl border bg-secondary/40 p-3 text-sm"><p className="mb-1 font-medium">Reviewer's note</p><p className="whitespace-pre-wrap break-words text-muted-foreground">{review.reason}</p></div>}
            {review?.status === "approved" ? <div className="rounded-xl bg-emerald-500/10 p-4 text-sm"><CheckCircle2 className="mb-2 size-6 text-emerald-600" /><p className="font-semibold">Check approved</p><p className="mt-1 text-muted-foreground">This independent check is complete. Fanecto Verified is a separate badge.</p></div> :
            review?.status === "pending" ? <div className="rounded-xl bg-amber-500/10 p-4 text-sm"><Clock3 className="mb-2 size-6 text-amber-600" /><p className="font-semibold">Submission received</p><p className="mt-1 text-muted-foreground">We are reviewing your evidence. You can return here to view the decision.</p></div> :
            <SubmitForm key={scope + ":" + (review?.revision ?? 0)} role={user.role} scope={scope} refresh={refresh} />}
            {review?.documents?.length ? <div className="border-t pt-3"><p className="mb-2 text-xs font-medium text-muted-foreground">Submitted documents</p>{review.documents.map((k) => <div key={k} className="flex items-center gap-2 py-1 text-sm"><FileCheck2 className="size-4 shrink-0 text-primary" />{documentLabels[k] ?? k}</div>)}</div> : null}
          </div>
        </section>
      </div>
    </>}
    <p className="text-xs leading-relaxed text-muted-foreground">Read our <Link to="/privacy" className="underline underline-offset-2">Privacy Policy</Link> and <Link to="/terms" className="underline underline-offset-2">Terms of use</Link>. Need help? <Link to="/support" className="underline underline-offset-2">Contact support</Link>.</p>
  </div>;
}

function CheckCard({ icon: Icon, title, description, review, selected, onClick }: { icon: typeof IdCard; title: string; description: string; review?: TrustReview; selected: boolean; onClick: () => void }) {
  return <button type="button" aria-pressed={selected} onClick={onClick} className={cn("flex w-full items-start gap-3 rounded-xl border bg-card p-3.5 text-left transition-colors hover:bg-secondary/40", selected && "border-primary ring-1 ring-primary/20")}>
    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span>
    <span className="min-w-0 flex-1 space-y-1"><span className="block break-words text-sm font-semibold">{title}</span><span className="block text-xs text-muted-foreground">{description}</span><Status review={review} /></span>
    <ChevronRight className="mt-2 size-4 shrink-0 text-muted-foreground" />
  </button>;
}

function SubmitForm({ role, scope, refresh }: { role: string; scope: string; refresh: () => Promise<void> }) {
  const [registered, setRegistered] = useState<boolean | null>(null);
  const [files, setFiles] = useState<Record<string, File>>({});
  const [ack, setAck] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const staged = useRef(new Map<File, string>());
  const agentIdentity = role === "agent" && scope === "identity";
  const kinds = scope !== "identity" ? [role === "landlord" ? "ownership_evidence" : "authority_evidence"] : agentIdentity && registered ? ["nin_evidence", "cac_evidence"] : ["nin_evidence"];
  const ready = adult && ack && (!agentIdentity || registered !== null) && kinds.every((k) => files[k]);
  return <form className="space-y-4" onSubmit={async (e) => {
    e.preventDefault();
    if (!ready || busy) return;
    setError(""); setBusy(true); setProgress("Preparing documents…");
    try {
      await trustApi.submit(scope, agentIdentity ? registered : null, Object.fromEntries(kinds.map((k) => [k, files[k]])), { acknowledged: ack, adultConfirmed: adult, staged: staged.current, onProgress: setProgress });
      staged.current.clear();
      toast.success("Submitted for manual review");
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Submission failed. Try again."); }
    finally { setBusy(false); setProgress(""); }
  }}>
    <fieldset disabled={busy} className="space-y-4">
      {agentIdentity && <fieldset className="space-y-2 text-sm"><legend className="font-medium">Do you operate as a CAC-registered business?</legend><div className="grid grid-cols-2 gap-2">{[true, false].map((v) => <Button key={String(v)} type="button" variant={registered === v ? "default" : "outline"} aria-pressed={registered === v} onClick={() => setRegistered(v)} className="h-auto min-h-10 whitespace-normal">{v ? "Yes, registered" : "Independent"}</Button>)}</div></fieldset>}
      <p className="text-sm leading-relaxed text-muted-foreground">{scope !== "identity" ? "Use ownership or management documents, or signed property authority. Redact unrelated personal details." : "Use NIMC-issued identity evidence. Keep the required details readable and redact unnecessary personal details. Do not enter a raw NIN."}</p>
      <label className="flex items-start gap-2.5 rounded-xl border p-3 text-sm leading-relaxed"><input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={adult} onChange={(e) => setAdult(e.target.checked)} /><span>I am 18 or older. If you are under 18, <Link to="/support" className="font-medium underline">contact support</Link> for guardian-assisted verification before uploading.</span></label>
      {adult && (!agentIdentity || registered !== null) && <div className="space-y-2"><p className="text-sm font-semibold">Required documents</p><p className="text-xs text-muted-foreground">PDF, JPEG, PNG or WebP · up to 20 MB each</p>{kinds.map((kind) => <div key={kind} className="rounded-xl border border-dashed p-3">
        <p className="mb-2 flex items-center gap-2 text-sm font-medium"><FileText className="size-4 shrink-0 text-primary" />{documentLabels[kind]}</p>
        {files[kind] ? <div className="flex items-center gap-2 rounded-lg bg-secondary/60 p-2.5"><FileCheck2 className="size-5 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{files[kind].name}</p><p className="text-xs text-muted-foreground">{Math.max(1, Math.round(files[kind].size / 1024))} KB</p></div><Button type="button" variant="ghost" size="icon" aria-label={`Remove ${documentLabels[kind]}`} onClick={() => { staged.current.delete(files[kind]); setFiles((old) => { const next = {...old}; delete next[kind]; return next; }); setError(""); }}><X className="size-4" /></Button></div> : <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium hover:bg-secondary focus-within:ring-2 focus-within:ring-primary"><UploadCloud className="size-4 text-primary" /> Choose document<input type="file" className="sr-only" aria-label={`Upload ${documentLabels[kind]}`} accept={verificationAccept} onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; try { verificationMime(file); setFiles((old) => ({...old, [kind]: file})); setError(""); } catch (err) { setError(err instanceof Error ? err.message : "Invalid document"); } e.target.value = ""; }} /></label>}
      </div>)}</div>}
      <label className="flex items-start gap-2.5 text-sm leading-relaxed"><input type="checkbox" className="mt-1 size-4 shrink-0 accent-primary" checked={ack} onChange={(e) => setAck(e.target.checked)} /><span>I confirm my evidence is accurate and I am authorised to submit it. I have read the <Link to="/privacy" className="underline">privacy notice</Link> and understand that Fanecto will review it.</span></label>
    </fieldset>
    {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle className="mt-0.5 size-4 shrink-0" /><p>{error}</p></div>}
    <Button type="submit" disabled={!ready || busy} className="min-h-11 w-full gap-2"><FileLock2 className="size-4" /><span aria-live="polite">{busy ? progress : "Submit for review"}</span></Button>
    {busy && <div className="h-1 overflow-hidden rounded-full bg-secondary" role="status" aria-label={progress}><div className="h-full w-1/2 animate-pulse rounded-full bg-primary" /></div>}
  </form>;
}
