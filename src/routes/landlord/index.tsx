import { useManagementAgreements } from "@/components/fanecto/agreement-view";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CalendarCheck, ChevronRight } from "lucide-react";
import { listMyInspections, toInspection } from "@/api/services/inspections";
import { inspectionProperty, pendingInspectionAccess } from "@/lib/fanecto/inspection-display";
import type { Inspection } from "@/lib/fanecto/types";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/fanecto/page-header";
import { Section, SoftItem, SoftList, StatCard } from "@/components/fanecto/kit";
import { PropertyPill, VerificationPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatNaira } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { useRentFeed } from "@/components/fanecto/rent-record";
import { usePaymentConfig } from "@/components/fanecto/payment-pending";
import { useProvider } from "@/components/fanecto/provider-profile";

export const Route = createFileRoute("/landlord/")({ component: LandlordHome });

function LandlordHome() {
  return (
    <RoleGate allow={["landlord"]}>
      <View />
    </RoleGate>
  );
}

/** The server returns only jobs this landlord is allowed to see.
 * Do not depend on the public property cache for pending access requests.
 */
function useLandlordInspectionFeed(viewer?: string) {
  const [state, setState] = useState<{ viewer?: string; jobs: Inspection[]; loaded: boolean; error: boolean }>({
    jobs: [], loaded: false, error: false,
  });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!viewer) return;
    let active = true;
    let inFlight = false;
    const refresh = async () => {
      if (!active || inFlight || document.visibilityState !== "visible") return;
      inFlight = true;
      try {
        const jobs = (await listMyInspections()).map(toInspection);
        if (active) setState({ viewer, jobs, loaded: true, error: false });
      } catch {
        if (active) setState((old) => ({
          viewer, jobs: old.viewer === viewer ? old.jobs : [],
          loaded: old.viewer === viewer && old.loaded, error: true,
        }));
      } finally {
        inFlight = false;
      }
    };
    void refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 30_000);
    return () => {
      active = false;
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.clearInterval(timer);
    };
  }, [viewer, attempt]);
  const current = state.viewer === viewer ? state : { jobs: [], loaded: false, error: false };
  return { ...current, retry: () => setAttempt((n) => n + 1) };
}

function View() {
  const user = useCurrentFanectoUser();
  const loadMyProperties = useFanecto((s) => s.loadMyProperties);
  const properties = useFanecto((s) =>
    s.properties.filter((p) => p.landlordId === user?.id && p.status !== "deleted"),
  );
  useEffect(() => {
    void loadMyProperties();
  }, [loadMyProperties]);
  const enquiries = useFanecto((s) =>
    s.conversations.filter((c) => c.context === "rental" && c.participantIds.includes(user?.id ?? "")),
  );
  const inspectionFeed = useLandlordInspectionFeed(user?.id);
  const pendingAccess = pendingInspectionAccess(inspectionFeed.jobs);
  const users = useFanecto((s) => s.users);
  const { rows: agreements } = useManagementAgreements();
  useRentFeed();
  const { data: record } = useProvider(user?.id);
  const includeTests = usePaymentConfig()?.include_test_history === true;
  const gross = useFanecto(s=>s.paymentRequests.filter(r=>r.fromUserId===user?.id && r.status==="paid" && (includeTests || !r.test)).reduce((sum,r)=>sum+r.annualRent,0));

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Landlord"
        title={`Hello, ${user?.firstName}.`}
        description="List directly. Agents are optional. Fanecto Verified is awarded separately from identity verification."
        actions={
          <Button asChild>
            <Link to="/landlord/properties/new">List a property</Link>
          </Button>
        }
      />

      {pendingAccess.length > 0 ? (
        <Card className="overflow-hidden border-primary/20 bg-card p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarCheck className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold">Inspection access requests</h2>
                <span aria-live="polite" className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                  {pendingAccess.length} pending
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                A paid inspection needs your approval before the visit can go ahead.
              </p>
            </div>
          </div>
          <ul className="mt-4 divide-y divide-border/70 rounded-xl bg-secondary/35 px-3">
            {pendingAccess.slice(0, 3).map((job) => {
              const property = inspectionProperty(job, properties.find((p) => p.id === job.propertyId));
              const inspectorName = job.inspectorName ?? users.find((u) => u.id === job.inspectorId)?.displayName;
              return (
                <li key={job.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium">{property.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {[inspectorName ?? "Inspector", job.scheduledAt ? formatDateTime(job.scheduledAt) : "Time to be confirmed"].join(" · ")}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          {pendingAccess.length > 3 ? (
            <p className="mt-2 text-xs text-muted-foreground">+{pendingAccess.length - 3} more pending</p>
          ) : null}
          {inspectionFeed.error ? <p role="alert" className="mt-2 text-xs text-muted-foreground">Could not refresh requests. <button type="button" onClick={inspectionFeed.retry} className="font-medium text-primary underline">Retry</button></p> : null}
          <Button asChild className="mt-4 w-full sm:w-auto">
            <Link to="/landlord/inspections">
              Review requests <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </Card>
      ) : inspectionFeed.error ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-sm text-muted-foreground" role="alert">Could not check inspection access requests.</p>
          <Button size="sm" variant="outline" onClick={inspectionFeed.retry}>Retry</Button>
        </Card>
      ) : !inspectionFeed.loaded ? (
        <div className="h-20 animate-pulse rounded-2xl bg-secondary" role="status" aria-label="Checking inspection requests" />
      ) : null}

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted-foreground">Verification</span>
        <VerificationPill status={user?.verificationStatus ?? "unverified"} />
        {user?.verificationStatus !== "verified" ? (
          <Button asChild size="sm" variant="outline">
            <Link to="/landlord/verification">Complete verification</Link>
          </Button>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Properties" value={properties.length} href="/landlord/properties" />
        <StatCard label="Enquiries" value={enquiries.length} href="/landlord/messages" />
        <StatCard label="Inspections" value={inspectionFeed.loaded ? inspectionFeed.jobs.length : "—"} hint={pendingAccess.length > 0 ? `${pendingAccess.length} awaiting access approval` : undefined} href="/landlord/inspections" />
        <StatCard label="Rent captured" value={formatNaira(gross)} hint="From your payment requests" href="/landlord/payments" />
        {record && <StatCard label="Successful rentals" value={record.completed} href="/landlord/profile" />}
      </div>
      <Section
        title="Your listings"
        action={
          <Link to="/landlord/properties" className="text-sm text-primary">
            Manage
          </Link>
        }
      >
        <SoftList>
          {properties.map((p) => (
            <SoftItem key={p.id}>
              <Link to="/landlord/properties/$id" params={{ id: p.id }} className="min-w-0">
                <p className="truncate text-sm font-medium">{p.title}</p>
                <p className="text-xs text-muted-foreground">
                  {p.area} · {formatNaira(p.annualRent)}
                </p>
              </Link>
              <PropertyPill status={p.status} />
            </SoftItem>
          ))}
        </SoftList>
      </Section>

      <Section
        title="Agent agreements"
        action={
          <Link to="/landlord/agreements" className="text-sm text-primary">
            All
          </Link>
        }
      >
        <ul className="space-y-2 text-sm">
          {agreements.map((a) => (
            <li key={a.id} className="surface px-4 py-3">
              {a.property_title} · {a.commission}% · {a.status}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

