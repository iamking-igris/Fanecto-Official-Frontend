import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loading } from "@/components/fanecto/loading";
import { inspectionProperty, pendingInspectionAccess } from "@/lib/fanecto/inspection-display";
import { useInspectionFeed } from "@/lib/fanecto/use-inspection-detail";
import { toast } from "sonner";
import { EmptyState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { InspectionPill } from "@/components/fanecto/status-pill";
import {
  CancelInspectionButton,
  InspectionRefundNotice,
} from "@/components/fanecto/cancel-inspection-dialog";
import { InspectionReschedulePanel } from "@/components/fanecto/inspection-reschedule";
import { ViewInspectionReportButton } from "@/components/fanecto/inspection-report-dialog";
import { RoleGate } from "@/components/layout/role-gate";
import { ReportDisputeButton } from "@/components/fanecto/report-dispute";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDateTime, formatNaira, formatPlace } from "@/lib/fanecto/format";
import { isAgentInventoryListing } from "@/lib/fanecto/property-management";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/landlord/inspections")({ component: Page });

function Page() {
  return (
    <RoleGate allow={["landlord", "agent"]}>
      <View />
    </RoleGate>
  );
}

function View() {
  const user = useCurrentFanectoUser();
  const feed = useInspectionFeed();
  const loadMyProperties = useFanecto((s) => s.loadMyProperties);
  useEffect(() => { void loadMyProperties(); }, [loadMyProperties]);
  const properties = useFanecto((s) =>
    s.properties.filter((p) =>
      user?.role === "agent" ? Boolean(user.id && isAgentInventoryListing(p, user.id)) : p.landlordId === user?.id,
    ),
  );
  const propertyIds = new Set(properties.map((p) => p.id));
  const inspections = useFanecto((s) => s.inspections.filter((i) => propertyIds.has(i.propertyId)));
  const users = useFanecto((s) => s.users);
  const approve = useFanecto((s) => s.approvePropertyAccess);
  const decline = useFanecto((s) => s.declinePropertyAccess);

  const [declineId, setDeclineId] = useState<string | null>(null);

  const pendingAuth = pendingInspectionAccess(inspections);
  const others = inspections.filter((i) => !pendingAuth.some((p) => p.id === i.id));

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Property access"
        title="Inspection requests"
        description="Paid inspections for your listings that need access approval appear here. When an inspector is scheduled on your listing, you authorize access for that visit only. This is not a hire decision and is not a legal title check."
      />

      <section className="space-y-3">
        <h2 className="font-display text-lg font-medium">Access requests</h2>
        {!inspections.length && feed.error ? (
          <div className="space-y-2"><p role="alert" className="text-sm text-muted-foreground">{feed.error}</p><Button variant="outline" size="sm" onClick={feed.retry}>Retry</Button></div>
        ) : !inspections.length && !feed.loaded ? <Loading /> : pendingAuth.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No pending access requests. When an inspector accepts a paid inspection on your property, it appears
            here for approval.
          </p>
        ) : (
          <ul className="space-y-3">
            {pendingAuth.map((i) => {
              const p = inspectionProperty(i, properties.find((x) => x.id === i.propertyId));
              const inspector = users.find((u) => u.id === i.inspectorId);
              const client = users.find((u) => u.id === i.seekerId);
              return (
                <Card key={i.id} className="space-y-3 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                        Inspection access requested
                      </p>
                      <p className="mt-1 font-medium">{p.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatPlace(p.area, p.city) || "Not set"}
                      </p>
                    </div>
                    <InspectionPill status={i.status} />
                  </div>
                  <div className="grid gap-2 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Inspector</p>
                      <p className="font-medium">{i.inspectorName ?? inspector?.displayName ?? "Inspector"}</p>
                      {inspector?.rating ? (
                        <p className="text-xs text-muted-foreground">{inspector.rating} rating</p>
                      ) : null}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Requested</p>
                      <p className="font-medium">
                        {i.scheduledAt ? formatDateTime(i.scheduledAt) : "—"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Client</p>
                      <p className="font-medium">{i.seekerName ?? client?.displayName ?? "Student"}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Inspection fee (client pays)</p>
                      <p className="font-medium tabular-nums">{formatNaira(i.fee)}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Approving authorizes this inspector to access the property for this appointment only. You are
                    not hiring the inspector through Fanecto.
                  </p>
                  <InspectionReschedulePanel inspection={i} compact />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={async () => {
                        const r = await approve(i.id);
                        if (!r.ok) toast.error(r.error ?? "Could not approve access");
                        else toast.success("Access approved — inspection confirmed");
                      }}
                    >
                      Approve access
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setDeclineId(i.id)}>
                      Decline access
                    </Button>
                    {p.listingAvailable ? (
                      <Button asChild size="sm" variant="ghost">
                        <Link to="/properties/$id" params={{ id: p.id }}>
                          View property
                        </Link>
                      </Button>
                    ) : null}
                    <CancelInspectionButton inspectionId={i.id} />
                    <ReportDisputeButton
                      context={{
                        type: "dispute",
                        category: "inspection",
                        inspectionId: i.id,
                        propertyId: i.propertyId,
                        againstUserId: i.inspectorId,
                        subject: `Inspection dispute · ${p.title}`,
                      }}
                    />
                  </div>
                </Card>
              );
            })}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-medium">All inspections on your listings</h2>
        {others.length === 0 && pendingAuth.length === 0 ? (
          <EmptyState
            title="No inspections yet"
            body="When a seeker books an inspection on your home, it will list here."
          />
        ) : others.length === 0 ? (
          <p className="text-sm text-muted-foreground">No other inspections.</p>
        ) : (
          <ul className="space-y-2">
            {others.map((i) => {
              const p = inspectionProperty(i, properties.find((x) => x.id === i.propertyId));
              const inspector = users.find((u) => u.id === i.inspectorId);
              return (
                <li
                  key={i.id}
                  className="space-y-3 rounded-xl bg-card px-4 py-3 shadow-[var(--shadow-border)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{p.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {i.inspectorName ?? inspector?.displayName ?? "Inspector"} ·{" "}
                        {i.scheduledAt ? formatDateTime(i.scheduledAt) : "—"}
                        {i.propertyAuthorizationStatus === "approved" ? " · Access authorized" : ""}
                      </p>
                    </div>
                    <InspectionPill status={i.status} />
                  </div>
                  <InspectionReschedulePanel inspection={i} compact />
                  <div className="flex flex-wrap gap-2">
                    <ViewInspectionReportButton inspection={i} />
                    {["cancelled", "access_declined", "no_show"].includes(i.status) ? (
                      <InspectionRefundNotice inspection={i} />
                    ) : (
                      <CancelInspectionButton inspectionId={i.id} />
                    )}
                    <ReportDisputeButton
                      context={{
                        type: "dispute",
                        category: "inspection",
                        inspectionId: i.id,
                        propertyId: i.propertyId,
                        againstUserId: i.inspectorId,
                        subject: `Inspection dispute · ${p.title}`,
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Dialog open={!!declineId} onOpenChange={(o) => !o && setDeclineId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline inspection access?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            The inspector will not be authorized to access this property for this inspection. The client will be
            notified that the inspection cannot proceed.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclineId(null)}>
              Keep request
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (declineId) {
                  const r = await decline(declineId);
                  if (!r.ok) toast.error(r.error ?? "Could not decline access");
                  else toast.success("Access declined");
                  setDeclineId(null);
                }
              }}
            >
              Decline access
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
