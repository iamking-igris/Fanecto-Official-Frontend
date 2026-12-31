import { useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Mail, Send, Search } from "lucide-react";
import { toast } from "sonner";
import { getContact, listContact, sendContactReply, type ContactFilter, type ContactReply } from "@/api/services/contact";
import { AdminCard, AdminEmpty, AdminError, AdminPageHeader } from "@/components/fanecto/admin/chrome";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatAdminDateTime } from "@/lib/fanecto/admin-display";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";

const FILTERS: { value: ContactFilter; label: string }[] = [
  { value: "all", label: "All enquiries" },
  { value: "new", label: "Awaiting reply" },
  { value: "replied", label: "Replied" },
];

const REPLY_STATUS: Record<ContactReply["status"], string> = {
  sent: "Sent",
  failed: "Failed — not sent",
  sending: "Sending / unconfirmed",
  unknown: "Delivery unconfirmed",
};

export function AdminContactPage() {
  const [status, setStatus] = useState<ContactFilter>("all");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const query = useAdminQuery(() => listContact(status, q, page), [status, q, page]);
  const total = query.data?.total ?? 0;

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-5">
      <AdminPageHeader title="Contact Inbox" description="Review enquiries from the public Contact page and send email replies."
        onRefresh={query.refresh} refreshing={query.loading} />
      {query.data && !query.data.email_ready && (
        <AdminCard className="border border-amber-500/40 text-sm">Email delivery is not configured. Enquiries are still saved, but replies cannot be sent until the email service is configured.</AdminCard>
      )}
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className={selectedId ? "hidden min-w-0 space-y-3 lg:block" : "min-w-0 space-y-3"}>
          <AdminCard className="space-y-3">
            <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); setQ(search.trim()); setPage(0); }}>
              <Input aria-label="Search enquiries" placeholder="Name, email or topic" maxLength={120} value={search}
                onChange={(event) => setSearch(event.target.value)} />
              <Button type="submit" variant="outline" size="icon" aria-label="Search"><Search className="size-4" /></Button>
            </form>
            <div className="flex flex-wrap gap-1.5" aria-label="Filter enquiries">
              {FILTERS.map((filter) => (
                <Button key={filter.value} size="sm" variant={status === filter.value ? "default" : "outline"}
                  aria-pressed={status === filter.value} onClick={() => { setStatus(filter.value); setPage(0); }}>
                  {filter.label}
                </Button>
              ))}
            </div>
            <p className="text-xs text-ops-muted">{total} {total === 1 ? "enquiry" : "enquiries"}</p>
          </AdminCard>
          {query.error ? <AdminError message={query.error} onRetry={query.refresh} /> :
            query.loading ? <AdminCard><p role="status" className="text-sm text-ops-muted">Loading enquiries…</p></AdminCard> :
            !query.data?.items.length ? <AdminEmpty title="No enquiries found" body="New enquiries submitted on the Contact page appear here." /> :
            <div className="space-y-2">
              {query.data.items.map((item) => (
                <button key={item.id} type="button" onClick={() => setSelectedId(item.id)}
                  aria-pressed={selectedId === item.id}
                  className={`surface-ops block w-full min-w-0 space-y-2 p-4 text-left hover:bg-ops-foreground/10 ${selectedId === item.id ? "ring-1 ring-primary" : ""}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="min-w-0 break-words text-sm font-semibold">{item.name}</span>
                    <Badge variant={item.status === "new" ? "default" : "outline"}>{item.status === "new" ? "New" : "Replied"}</Badge>
                  </div>
                  <p className="truncate text-sm font-medium">{item.topic}</p>
                  <p className="truncate text-xs text-ops-muted">{item.email}</p>
                  <p className="line-clamp-2 text-xs text-ops-muted">{item.message}</p>
                  <p className="text-xs text-ops-muted">{formatAdminDateTime(item.created_at)}</p>
                </button>
              ))}
            </div>}
          <div className="flex items-center justify-between gap-2">
            <Button variant="outline" size="sm" disabled={page === 0 || query.loading} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="size-4" /> Previous</Button>
            <span className="text-xs text-ops-muted">Page {page + 1}</span>
            <Button variant="outline" size="sm" disabled={(page + 1) * 25 >= total || query.loading} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="size-4" /></Button>
          </div>
        </div>
        <div className={selectedId ? "min-w-0" : "hidden min-w-0 lg:block"}>
          {selectedId ? <ContactThread key={selectedId} id={selectedId} emailReady={query.data?.email_ready === true}
            onBack={() => setSelectedId(null)} onChange={query.refresh} /> :
            <AdminCard className="flex min-h-72 flex-col items-center justify-center gap-3 text-center">
              <Mail className="size-8 text-ops-muted" />
              <h2 className="font-semibold">Select an enquiry</h2>
              <p className="text-sm text-ops-muted">Read the message and reply directly by email.</p>
            </AdminCard>}
        </div>
      </div>
    </div>
  );
}

function ContactThread({ id, emailReady, onBack, onChange }: {
  id: string; emailReady: boolean; onBack: () => void; onChange: () => void;
}) {
  const query = useAdminQuery(() => getContact(id), [id]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const request = useRef<{ id: string; body: string } | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [confirmUncertain, setConfirmUncertain] = useState(false);

  async function send() {
    if (busy || !emailReady || !draft.trim()) return;
    if (!request.current) request.current = { id: crypto.randomUUID(), body: draft.trim() };
    const attempt = request.current;
    setBusy(true);
    try {
      const result = await sendContactReply(id, attempt.id, attempt.body);
      request.current = null;
      setRetrying(false);
      setConfirmUncertain(false);
      if (result.status === "sent") {
        setDraft("");
        toast.success("Reply accepted by the email provider.");
      } else if (result.status === "failed") {
        toast.error("Email rejected. Your reply is saved; check email settings before retrying.");
      } else {
        setDraft("");
        toast.warning("Delivery is unconfirmed. Check Resend before sending another reply.");
      }
    } catch (error) {
      setRetrying(true);
      toast.error(error instanceof Error ? error.message : "Could not confirm the reply. Try checking again.");
    } finally {
      setBusy(false);
      query.refresh();
      onChange();
    }
  }

  const row = query.data;
  const uncertain = row?.replies.some((reply) => reply.status === "sending" || reply.status === "unknown");
  return (
    <div className="space-y-4">
      <Button variant="ghost" className="lg:hidden" onClick={onBack} disabled={busy}><ArrowLeft className="size-4" /> Back to enquiries</Button>
      {query.error ? <AdminError message={query.error} onRetry={query.refresh} /> :
        !row ? <AdminCard><p role="status" className="text-sm text-ops-muted">Loading enquiry…</p></AdminCard> :
        <>
          <AdminCard className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="min-w-0 break-words text-xl font-semibold">{row.topic}</h2>
              <Badge variant={row.status === "new" ? "default" : "outline"}>{row.status === "new" ? "Awaiting reply" : "Replied"}</Badge>
            </div>
            <div className="border-y border-ops-foreground/10 py-3 text-sm">
              <p className="break-words font-semibold">{row.name}</p>
              <p className="break-all text-ops-muted">{row.email}</p>
              <p className="mt-1 text-xs text-ops-muted">{formatAdminDateTime(row.created_at)}</p>
            </div>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{row.message}</p>
          </AdminCard>
          <AdminCard className="min-w-0 space-y-4">
            <h3 className="font-semibold">Email replies</h3>
            {row.replies.length === 0 ? <p className="text-sm text-ops-muted">No replies yet.</p> :
              row.replies.map((reply) => (
                <div key={reply.id} className="space-y-2 rounded-xl border border-ops-foreground/15 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={reply.status === "sent" ? "outline" : reply.status === "failed" ? "destructive" : "secondary"}>{REPLY_STATUS[reply.status]}</Badge>
                    <span className="text-xs text-ops-muted">{formatAdminDateTime(reply.sent_at ?? reply.created_at)}</span>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm">{reply.body}</p>
                </div>
              ))}
            <form className="space-y-3 border-t border-ops-foreground/15 pt-4" onSubmit={(event) => { event.preventDefault(); void send(); }}>
              <p className="break-all text-xs text-ops-muted">To: <span className="font-medium text-ops-foreground">{row.email}</span></p>
              <p className="break-words text-xs text-ops-muted">Subject: Re: {row.topic}</p>
              <Label htmlFor="contact-reply">Write your reply</Label>
              <Textarea id="contact-reply" rows={6} maxLength={5000} required value={draft}
                disabled={busy || retrying} onChange={(event) => setDraft(event.target.value)} placeholder="Type your email response…" />
              <div className="flex justify-between text-xs text-ops-muted"><span>Sent using Fanecto’s branded email.</span><span>{draft.length}/5000</span></div>
              {uncertain && !retrying && (
                <label className="flex items-start gap-2 text-sm text-ops-muted">
                  <input className="mt-1 accent-primary" type="checkbox" checked={confirmUncertain}
                    onChange={(event) => setConfirmUncertain(event.target.checked)} />
                  <span>An earlier reply is unconfirmed. I have checked the Resend dashboard before sending another email.</span>
                </label>
              )}
              {retrying && <p className="text-sm text-ops-muted">The last request could not be confirmed. Check again using the same request ID to avoid sending twice.</p>}
              <Button type="submit" disabled={busy || query.loading || !emailReady || !draft.trim() || (!!uncertain && !retrying && !confirmUncertain)}>
                <Send className="size-4" /> {busy ? "Sending…" : retrying ? "Check / retry same reply" : "Send email"}
              </Button>
            </form>
          </AdminCard>
        </>}
    </div>
  );
}
