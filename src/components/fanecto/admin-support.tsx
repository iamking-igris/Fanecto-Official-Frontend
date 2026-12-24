import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { listSupportTickets, replyToSupportTicket } from "@/api/services/admin";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatAdminDateTime, humanizeStatus } from "@/lib/fanecto/admin-display";
import { adminMessagesHref, adminUserHref } from "@/lib/fanecto/admin-links";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";

export function AdminSupportPage({ initialTicketId }: { initialTicketId?: string }) {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const query = useAdminQuery(
    () => listSupportTickets({ status, q, page }),
    [status, q, page],
  );
  const [selectedId, setSelectedId] = useState(initialTicketId ?? "");
  const selected = useMemo(
    () => query.data?.items.find((item) => item.id === selectedId) ?? query.data?.items[0],
    [query.data, selectedId],
  );
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title="Help & Support"
        description="Read the user’s report, reply in Fanecto Support, and resolve the ticket."
        onRefresh={query.refresh}
        refreshing={query.loading}
      />
      <AdminCard className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          placeholder="Search tickets"
          className="bg-transparent text-ops-foreground"
        />
        <select
          aria-label="Filter by status"
          className="rounded-md border border-ops-foreground/15 bg-transparent p-2 text-ops-foreground"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All statuses</option>
          {["submitted", "reviewing", "resolved"].map((item) => (
            <option key={item} value={item}>
              {humanizeStatus(item)}
            </option>
          ))}
        </select>
      </AdminCard>
      {query.loading && !query.data ? <AdminSkeleton /> : null}
      {query.error && !query.data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}
      {query.data && !query.data.items.length ? (
        <AdminEmpty title="No tickets" body="New help requests will appear here." />
      ) : null}
      {query.data?.items.length ? (
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-2">
            {query.data.items.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                onClick={() => setSelectedId(ticket.id)}
                className={`surface-ops w-full p-4 text-left transition-colors hover:bg-ops-foreground/10 ${
                  selected?.id === ticket.id ? "ring-1 ring-primary/50" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <strong>{ticket.subject}</strong>
                  <Badge variant="outline">{humanizeStatus(ticket.status)}</Badge>
                </div>
                <p className="mt-1 text-sm text-ops-muted">
                  {ticket.user?.name || "Unknown user"} · {ticket.category}
                </p>
              </button>
            ))}
          </div>
          {selected ? (
            <AdminCard className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold">{selected.subject}</h2>
                <p className="text-sm text-ops-muted">
                  {humanizeStatus(selected.status)} · {formatAdminDateTime(selected.createdAt)}
                </p>
              </div>
              {selected.user && adminUserHref(selected.user.id) ? (
                <Link to={adminUserHref(selected.user.id) as never}>
                  <PersonChip
                    person={{
                      id: selected.user.id,
                      name: selected.user.name,
                      email: null,
                      role: selected.user.role,
                      avatar_url: null,
                    }}
                    label="Reporter"
                  />
                </Link>
              ) : null}
              <p className="whitespace-pre-wrap text-sm">{selected.description || "No description."}</p>
              {selected.conversationId ? (
                <Button asChild variant="outline" size="sm">
                  <Link to={adminMessagesHref(selected.conversationId) as never}>
                    Open conversation
                  </Link>
                </Button>
              ) : null}
              <Textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Reply to this report…"
                rows={5}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  disabled={busy || !reply.trim()}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await replyToSupportTicket(selected.id, reply.trim(), "reviewing");
                      toast.success("Reply sent");
                      setReply("");
                      query.refresh();
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Unable to reply");
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Send reply
                </Button>
                <Button
                  variant="outline"
                  disabled={busy || !reply.trim()}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await replyToSupportTicket(selected.id, reply.trim(), "resolved");
                      toast.success("Reply sent and ticket resolved");
                      setReply("");
                      query.refresh();
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Unable to reply");
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  Reply and resolve
                </Button>
              </div>
            </AdminCard>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
