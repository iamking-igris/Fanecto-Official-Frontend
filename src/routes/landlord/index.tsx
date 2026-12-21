import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { PageHeader } from "@/components/fanecto/page-header";
import { Section, SoftItem, SoftList, StatCard } from "@/components/fanecto/kit";
import { PropertyPill, VerificationPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { useRentFeed } from "@/components/fanecto/rent-record";
import { useProvider } from "@/components/fanecto/provider-profile";

export const Route = createFileRoute("/landlord/")({ component: LandlordHome });

function LandlordHome() {
  return (
    <RoleGate allow={["landlord"]}>
      <View />
    </RoleGate>
  );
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
  const inspections = useFanecto((s) =>
    s.inspections.filter((i) => properties.some((p) => p.id === i.propertyId)),
  );
  const agreements = useFanecto((s) => s.agreements.filter((a) => a.landlordId === user?.id));
  useRentFeed();
  const { data: record } = useProvider(user?.id);
  const gross = useFanecto(s=>s.paymentRequests.filter(r=>r.fromUserId===user?.id && r.status==="paid" && !r.test).reduce((sum,r)=>sum+r.annualRent,0));
  const testGross = useFanecto(s=>s.paymentRequests.filter(r=>r.fromUserId===user?.id && r.status==="paid" && r.test).reduce((sum,r)=>sum+r.annualRent,0));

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
        <StatCard label="Inspections" value={inspections.length} href="/landlord/inspections" />
        <StatCard label="Rent captured" value={formatNaira(gross)} hint="From your payment requests" href="/landlord/payments" />
        {record && <StatCard label="Successful jobs" value={record.completed} href="/landlord/profile" />}
      </div>
      {record && ((record.test_completed ?? record.work.filter(j => j.test).length) > 0 || testGross > 0) && (
        <div className="rounded-2xl border border-dashed bg-card p-4">
          <h2 className="font-semibold">Test activity</h2>
          <p className="mt-1 text-sm text-muted-foreground">{record.test_completed ?? record.work.filter(j => j.test).length} test jobs · {formatNaira(testGross)} test rent captured from your requests</p>
          <p className="mt-1 text-xs text-muted-foreground">Not included in real earnings or reputation.</p>
        </div>
      )}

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
              {a.commissionValue}
              {a.commissionType === "percent" ? "%" : ""} · {a.status}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
