import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock3, FileLock2, ShieldCheck, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { SettingsBack, SettingsSection } from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trustApi, documentLabels, trustStatusLabels, type TrustReview, type TrustState } from "@/api/services/trust";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { fetchMe } from "@/api/services/auth";

export const Route = createFileRoute("/settings/verification")({ component: VerificationSettings });

function ReviewState({ review }: { review?: TrustReview }) {
  const approved = review?.status === "approved";
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${approved ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-secondary text-foreground"}`}>
        {approved ? <CheckCircle2 className="size-3.5" /> : <Clock3 className="size-3.5" />}
        {review ? trustStatusLabels[review.status] : "Not submitted"}
      </span>
      {review?.reason && <p className="w-full text-sm text-muted-foreground">{review.reason}</p>}
    </div>
  );
}

function VerificationSettings() {
  const user = useCurrentFanectoUser();
  const [data, setData] = useState<TrustState | null>(null);
  const [error, setError] = useState("");
  const [scope, setScope] = useState("identity");
  const refresh = useCallback(async () => {
    setError("");
    try {
      const state = await trustApi.mine();
      if (useFanecto.getState().sessionUserId !== user?.id) return;
      setData(state);
      if (user?.id) {
        const fresh = await fetchMe();
        if (useFanecto.getState().sessionUserId === fresh.id) useFanecto.getState().setSessionUser(fresh);
      }
    }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load verification."); }
  }, [user?.id]);
  useEffect(() => { setData(null); void refresh(); }, [refresh]);
  if (!user) return null;
  const review = data?.reviews.find((r) => r.scope === scope);
  const provider = ["landlord", "agent"].includes(user.role);
  const isStudent = ["student", "seeker"].includes(user.role);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <SettingsBack />
      <PageHeader title="Trust & verification" description="Complete your checks to use Fanecto's trusted marketplace." />
      <div className="flex items-start gap-3 rounded-2xl border bg-card p-4 text-sm">
        <ShieldCheck className="mt-0.5 size-6 shrink-0 text-primary" />
        <div><p className="font-semibold">Your documents are private</p><p className="mt-1 text-muted-foreground">Only authorised reviewers can inspect submitted evidence. An approval is a document review, not an official guarantee of identity or ownership.</p></div>
      </div>
      {error ? <div role="alert" className="rounded-xl border p-4 text-sm"><p>{error}</p><Button className="mt-2" variant="outline" size="sm" onClick={refresh}>Try again</Button></div> : !data ? <p className="text-sm text-muted-foreground">Loading your checks…</p> : <>
        <SettingsSection title="Your verification checklist">
          <div className="space-y-3 p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="font-medium">{isStudent ? "Basic identity" : "Identity review"}</p><p className="text-muted-foreground">{user.role === "inspector" ? "Identity, onboarding and training" : isStudent ? "No NIN needed" : "Required before starting rental business"}</p></div><ReviewState review={data.reviews.find((r) => r.scope === "identity")} /></div>
            {provider && <div className="border-t pt-3"><p className="font-medium">Property authority</p><p className="text-muted-foreground">Every property needs its own approval. You can prepare drafts while waiting.</p>
              {data.properties.length ? data.properties.map((p) => <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3" key={p.id}><span className="font-medium">{p.title}</span><Button variant="outline" size="sm" onClick={() => setScope(p.id)}>{trustStatusLabels[data.reviews.find((r) => r.scope === p.id)?.status ?? "pending"] === "Under review" && !data.reviews.some((r) => r.scope === p.id) ? "Submit evidence" : "View check"}</Button><ReviewState review={data.reviews.find((r) => r.scope === p.id)} /></div>) : <p className="mt-2 text-xs text-muted-foreground">Create a property draft first, then submit its evidence here.</p>}
            </div>}
          </div>
        </SettingsSection>
        <SettingsSection title={scope === "identity" ? "Submit identity evidence" : `Property: ${data.properties.find((p) => p.id === scope)?.title ?? "Authority review"}`} description="PDF, JPEG, PNG or WebP, up to 20 MB per document.">
          <div className="space-y-4 p-4">
            {provider && <label className="block space-y-1 text-sm">Check to complete<select className="h-10 w-full rounded-lg border bg-background px-3" value={scope} onChange={(e) => setScope(e.target.value)}><option value="identity">Identity review</option>{data.properties.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select></label>}
            <ReviewState review={review} />
            {review?.status === "approved" ? <p className="text-sm text-muted-foreground">Approved. Property authority, identity checks and the Fanecto Verified badge remain separate.</p> : review?.status === "pending" ? <p className="text-sm text-muted-foreground">We are reviewing your evidence. Check back here for a decision.</p> : <SubmitForm key={scope + (review?.revision ?? 0)} role={user.role} scope={scope} refresh={refresh} />}
          </div>
        </SettingsSection>
        <p className="text-xs text-muted-foreground">Read our <Link to="/privacy" className="underline">Privacy Policy</Link> and <Link to="/terms" className="underline">Terms of use</Link>. Need help or want to challenge a decision? <Link to="/support" className="underline">Contact support</Link>.</p>
      </>}
    </div>
  );
}

function SubmitForm({ role, scope, refresh }: { role: string; scope: string; refresh: () => Promise<void> }) {
  const [registered, setRegistered] = useState<boolean | null>(null);
  const [files, setFiles] = useState<Record<string, File>>({});
  const [ack, setAck] = useState(false);
  const [adult, setAdult] = useState(false);
  const [busy, setBusy] = useState(false);
  const agentIdentity = role === "agent" && scope === "identity";
  const basic = role === "student" || role === "seeker";
  const kinds = scope !== "identity" ? [role === "landlord" ? "ownership_evidence" : "authority_evidence"] : basic ? ["basic_identity"] : agentIdentity && registered ? ["nin_evidence", "cac_evidence"] : ["nin_evidence"];
  const ready = adult && ack && (!agentIdentity || registered !== null) && kinds.every((k) => files[k]);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault(); if (!ready || busy) return; setBusy(true);
      try { await trustApi.submit(scope, agentIdentity ? registered : null, Object.fromEntries(kinds.map((k) => [k, files[k]]))); toast.success("Submitted for manual review"); await refresh(); }
      catch (err) { toast.error(err instanceof Error ? err.message : "Submission failed. Try again."); }
      finally { setBusy(false); }
    }}>
      {agentIdentity && <fieldset className="space-y-2 text-sm"><legend className="font-medium">Do you operate as a CAC-registered business?</legend><div className="flex flex-wrap gap-2">{[true, false].map((v) => <Button key={String(v)} type="button" variant={registered === v ? "default" : "outline"} onClick={() => setRegistered(v)}>{v ? "Yes, registered" : "No, independent"}</Button>)}</div></fieldset>}
      <p className="text-sm text-muted-foreground">{scope !== "identity" ? "Provide evidence linking you to this property, such as ownership/management documents or signed authority. Hide unrelated parties’ personal details." : basic ? "Use a student ID, admission letter or suitable basic ID. Do not submit your NIN. Redact unnecessary numbers and personal details." : "Provide NIMC-issued identity evidence. Keep the details required to review your identity readable, and redact unnecessary numbers, addresses and other details. Do not enter a raw NIN here."}</p>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-primary" checked={adult} onChange={(e) => setAdult(e.target.checked)} /><span>I am 18 or older. If you are under 18 or need guardian assistance, <Link to="/support" className="font-medium underline">contact support</Link> before uploading any identification.</span></label>
      {adult && kinds.map((kind) => <label key={kind} className="block rounded-xl border border-dashed p-3 space-y-2"><span className="flex items-center gap-2 text-sm font-medium"><UploadCloud className="size-4 text-primary" />{documentLabels[kind]}</span><Input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required onChange={(e) => { const file = e.target.files?.[0]; setFiles((old) => { const next = {...old}; if (file) next[kind] = file; else delete next[kind]; return next; }); }} /></label>)}
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-primary" checked={ack} onChange={(e) => setAck(e.target.checked)} /><span>I confirm the evidence is accurate and I am authorised to submit it. I have read the privacy notice and understand that Fanecto will review the documents.</span></label>
      <Button type="submit" disabled={!ready || busy} className="gap-2"><FileLock2 className="size-4" />{busy ? "Uploading and submitting…" : "Submit for review"}</Button>
    </form>
  );
}
