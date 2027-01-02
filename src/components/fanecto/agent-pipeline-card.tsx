import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { PersonAvatar } from "@/components/fanecto/person-avatar";
import { Button } from "@/components/ui/button";
import { agentLeadMessagesSearch, leadPeer, type AgentPipelineItem } from "@/lib/fanecto/agent-leads";
import { useFanecto } from "@/lib/fanecto/store";
import { relativeTime } from "@/lib/fanecto/format";

export function AgentPipelineCard({ item, userId }: { item: AgentPipelineItem; userId: string }) {
  const a = item.kind === "agreement" ? item.agreement : undefined;
  const c = item.conversation;
  const property = useFanecto(s => s.properties.find(p => p.id === c?.propertyId));
  const peer = a ? { name: a.landlord?.displayName || a.landlord_name, avatar: a.landlord?.avatarUrl ?? undefined } : c ? leadPeer(c, userId) : { name: "Landlord", avatar: undefined };
  const status = a ? a.status === "pending" ? a.proposer_id === userId ? "Awaiting response" : "Needs your response" : a.status : c?.context === "agreement" ? "Landlord enquiry" : "Rental enquiry";
  return (
    <article className="surface flex flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <PersonAvatar name={peer.name} src={peer.avatar} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold truncate">{peer.name}</p>
          <p className="text-sm text-muted-foreground break-words">{a?.property_title || property?.title || c?.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{item.updatedAt ? relativeTime(item.updatedAt) : ""}{a ? ` · ${a.commission}% commission` : ""}</p>
        </div>
        {c?.unreadCount ? <span className="rounded-full bg-primary px-2 py-1 text-xs text-primary-foreground">{c.unreadCount} new</span> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium capitalize">{status}</span>
        <div className="ml-auto flex flex-wrap gap-2">
          {c || a?.conversation_id ? <Button asChild size="sm" variant="outline"><Link to="/agent/messages" search={agentLeadMessagesSearch(c?.id || a!.conversation_id!)}><MessageCircle className="size-4" /> Chat</Link></Button> : null}
          {a && <Button asChild size="sm"><Link to="/agent/agreements/$id" params={{ id: a.id }}>Open agreement <ArrowUpRight className="size-4" /></Link></Button>}
        </div>
      </div>
    </article>
  );
}
