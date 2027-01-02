import { CardRows } from "@/components/fanecto/page-loading";
import { useManagementAgreements } from "@/components/fanecto/agreement-view";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useProvider } from "@/components/fanecto/provider-profile";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import { PageHeader } from "@/components/fanecto/page-header";
import { Section, SoftItem, SoftList, StatCard } from "@/components/fanecto/kit";
import { PropertyPill, VerificationPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { isAgentInventoryListing } from "@/lib/fanecto/property-management";
import { agentPipeline } from "@/lib/fanecto/agent-leads";
import { pendingInspectionAccess } from "@/lib/fanecto/inspection-display";
import { useInspectionFeed } from "@/lib/fanecto/use-inspection-detail";
import { AgentPipelineCard } from "@/components/fanecto/agent-pipeline-card";
import { EmptyState } from "@/components/fanecto/empty-state";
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
  const conversations = useFanecto(s => s.conversations);
  const { rows: agreements, loading: agreementsLoading } = useManagementAgreements();
  const leads = agentPipeline(conversations, agreements, user?.id ?? "");
  const pendingAccess = pendingInspectionAccess(inspections);

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Agent workspace"
        title={<span className="inline-flex min-w-0 max-w-full items-center gap-1.5"><span className="min-w-0 break-words">{user?.displayName ?? "Agent"}</span><FanectoVerifiedBadge user={user} /></span>}
        description="Manage your properties, enquiries and landlord partnerships from one workspace."
        actions={<Button asChild><Link to="/agent/properties/new">New listing draft</Link></Button>}
      />

      <div className="flex flex-wrap items-center gap-2">
        <VerificationPill status={user?.verificationStatus ?? "unverified"} />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Listings" value={listings.length} href="/agent/properties" />
        <StatCard label="Leads & agreements" value={agreementsLoading ? "—" : leads.length} href="/agent/leads" />
        <StatCard
          label="Inspections"
          value={inspectionFeed.loaded ? inspections.length : "—"}
          hint={pendingAccess.length > 0 ? `${pendingAccess.length} awaiting access approval` : undefined}
          href="/agent/inspections"
        />
        <StatCard label="Agreements" value={agreementsLoading ? "—" : agreements.length} hint={`${agreements.filter(a => a.status === "pending").length} pending · ${agreements.filter(a => a.status === "active").length} active`} href="/agent/agreements" />
        {profile && <StatCard label="Successful jobs" value={profile.completed} href="/agent/profile" />}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline"><Link to="/agent/agreements">Open agreements</Link></Button>
        <Button asChild variant="outline"><Link to="/agent/leads" search={{ tab: "landlords" }}>Find landlords</Link></Button>
      </div>
      <Section title="Recent activity" action={<Link to="/agent/leads" className="text-sm text-primary">All leads</Link>}>
        {leads.length ? <div className="grid gap-3 xl:grid-cols-2">{leads.slice(0, 4).map(item => <AgentPipelineCard key={item.kind + item.id} item={item} userId={user?.id ?? ""} />)}</div> : agreementsLoading ? <div role="status" aria-label="Loading activity"><CardRows avatar actions count={2}/></div> : <EmptyState title="No activity yet." body="Rental enquiries and agreements will appear here." />}
      </Section>

      <Section title="Your inventory" action={<Link to="/agent/properties" className="text-sm text-primary">All listings</Link>}>
        <SoftList>
          {listings.slice(0, 5).map((p) => (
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
