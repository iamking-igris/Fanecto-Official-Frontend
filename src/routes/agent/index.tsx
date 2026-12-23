import { useManagementAgreements } from "@/components/fanecto/agreement-view";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useProvider } from "@/components/fanecto/provider-profile";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import { PageHeader } from "@/components/fanecto/page-header";
import { Section, SoftItem, SoftList, StatCard } from "@/components/fanecto/kit";
import { PropertyPill, VerificationPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { formatNaira, relativeTime } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { canPublishAgent } from "@/lib/fanecto/agent-listing-policy";
import { isAgentInventoryListing } from "@/lib/fanecto/property-management";
import { agentLeadMessagesSearch, openAgentLeads } from "@/lib/fanecto/agent-leads";
import { pendingInspectionAccess } from "@/lib/fanecto/inspection-display";
import { useInspectionFeed } from "@/lib/fanecto/use-inspection-detail";
import { useEffect } from "react";

export const Route = createFileRoute("/agent/")({
  component: () => (
    <RoleGate allow={["agent"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const user = useCurrentFanectoUser();
  const { data: profile } = useProvider(user?.id);
  const loadMyProperties = useFanecto((s) => s.loadMyProperties);
  const loadConversations = useFanecto((s) => s.loadConversations);
  const listings = useFanecto((s) => s.properties.filter((p) => user?.id && isAgentInventoryListing(p, user.id)));
  const inspectionFeed = useInspectionFeed();
  const inspections = useFanecto((s) => s.inspections);
  useEffect(() => {
    void loadMyProperties();
    void loadConversations();
  }, [loadMyProperties, loadConversations]);
  const leads = useFanecto((s) => openAgentLeads(s.conversations, user?.id ?? ""));
  const { rows: agreements } = useManagementAgreements();
  const canPublish = canPublishAgent(user);
  const pendingAccess = pendingInspectionAccess(inspections);

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Agent workspace"
        title={<span className="inline-flex min-w-0 max-w-full items-center gap-1.5"><span className="min-w-0 break-words">{user?.displayName ?? "Agent"}</span><FanectoVerifiedBadge user={user} /></span>}
        description={user?.agentListingTestMode && user.verificationStatus !== "verified"
          ? "Testing mode: agent verification is temporarily optional. You can publish your own listings."
          : "Publish your own listings once verified. No subscription plans. Commission is negotiated on Fanecto."}
        actions={
          canPublish ? (
            <Button asChild>
              <Link to="/agent/properties/new">New listing</Link>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to="/agent/verification">Verification required</Link>
            </Button>
          )
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <VerificationPill status={user?.verificationStatus ?? "unverified"} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Listings" value={listings.length} href="/agent/properties" />
        <StatCard label="Open leads" value={leads.length} href="/agent/leads" />
        <StatCard
          label="Inspections"
          value={inspectionFeed.loaded ? inspections.length : "—"}
          hint={pendingAccess.length > 0 ? `${pendingAccess.length} awaiting access approval` : undefined}
          href="/agent/inspections"
        />
        <StatCard label="Agreements" value={agreements.length} href="/agent/agreements" />
        {profile && <StatCard label="Successful jobs" value={profile.completed} href="/agent/profile" />}
      </div>
      {agreements.some(a => a.status === "pending") && <Section title="Pending agent agreements">
        <ul className="space-y-2">{agreements.filter(a=>a.status==="pending").map(a=><li key={a.id}>
          <Link to="/agent/agreements/$id" params={{id:a.id}} className="surface flex items-center justify-between gap-3 p-4">
            <div><p className="font-medium">{a.property_title}</p><p className="text-sm text-muted-foreground">{a.landlord_name} · {a.commission}%</p></div>
            <span className="text-sm text-primary">{a.proposer_id===user?.id?"Awaiting response":"Review"}</span>
          </Link>
        </li>)}</ul>
      </Section>}
      <Section
        title="Leads"
        action={
          <Link to="/agent/leads" className="text-sm text-primary">
            All leads
          </Link>
        }
      >
        <ul className="space-y-2">
          {leads.slice(0, 4).map((c) => (
            <li key={c.id} className="surface flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{c.title}</p>
                <p className="text-xs text-muted-foreground">{relativeTime(c.updatedAt)}</p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link to="/agent/messages" search={agentLeadMessagesSearch(c.id)}>Open</Link>
              </Button>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Managed inventory">
        <SoftList>
          {listings.map((p) => (
            <SoftItem key={p.id}>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{p.title}</p>
                <p className="text-xs text-muted-foreground">{formatNaira(p.annualRent)}</p>
              </div>
              <PropertyPill status={p.status} />
            </SoftItem>
          ))}
        </SoftList>
      </Section>
    </div>
  );
}
