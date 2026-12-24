import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { getMyDispute, listMyDisputes, sendDisputeMessage } from "@/api/services/disputes";
import { EmptyState, ErrorState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/fanecto/format";
import { humanizeDisputeLabel, visibleTimeline } from "@/lib/fanecto/disputes";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";

export function MyDisputesPage() {
  const query = useAdminQuery(() => listMyDisputes(), []);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        kicker="Help"
        title="My disputes & reports"
        description="Track cases you opened and reply to Fanecto operations."
      />
      {query.loading && !query.data ? <p className="text-sm text-muted-foreground">Loading…</p> : null}
      {query.error && !query.data ? (
        <ErrorState body={query.error} onRetry={query.refresh} />
      ) : null}
      {query.data && !query.data.length ? (
        <EmptyState
          title="No disputes or reports"
          body="When you report a listing, payment or conversation, it will appear here."
        />
      ) : null}
      <div className="space-y-3">
        {query.data?.map((item) => (
          <Link key={item.id} to="/disputes/$disputeId" params={{ disputeId: item.id }}>
            <Card className="space-y-1 p-4 hover:border-primary/40">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{item.subject}</p>
                <span className="text-xs text-muted-foreground">
                  {humanizeDisputeLabel(item.status)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {humanizeDisputeLabel(item.type)} · {humanizeDisputeLabel(item.category)}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function MyDisputeDetailPage({ disputeId }: { disputeId: string }) {
  const query = useAdminQuery(() => getMyDispute(disputeId), [disputeId]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const data = query.data;
  const timeline = data ? visibleTimeline(data.timeline, false) : [];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link to="/disputes">← Back</Link>
      </Button>
      <PageHeader
        kicker="My disputes & reports"
        title={data?.subject || "Case"}
        description={data ? humanizeDisputeLabel(data.status) : "Loading this case"}
      />
      {query.error && !data ? <ErrorState body={query.error} onRetry={query.refresh} /> : null}
      {data ? (
        <>
          <Card className="space-y-2 p-4">
            <p className="text-sm text-muted-foreground">
              {humanizeDisputeLabel(data.type)} · {humanizeDisputeLabel(data.category)}
            </p>
            <p className="whitespace-pre-wrap text-sm">{data.description || "No description."}</p>
          </Card>
          <div className="space-y-2">
            {timeline.map((item) => (
              <Card key={item.id} className="space-y-1 p-4">
                <p className="text-xs text-muted-foreground">
                  {item.author?.name || "Fanecto"} · {formatDateTime(item.createdAt)}
                </p>
                <p className="whitespace-pre-wrap text-sm">{item.body}</p>
              </Card>
            ))}
          </div>
          <Card className="space-y-3 p-4">
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              placeholder="Reply to this case"
            />
            <Button
              disabled={busy || !body.trim()}
              onClick={async () => {
                setBusy(true);
                try {
                  const next = await sendDisputeMessage(disputeId, body.trim());
                  query.setData(next);
                  setBody("");
                  toast.success("Message sent");
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Could not send");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Send
            </Button>
          </Card>
        </>
      ) : null}
    </div>
  );
}
