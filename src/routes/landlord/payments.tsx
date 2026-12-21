import { PayoutSettings } from "@/components/fanecto/payout-settings";
import { createFileRoute } from "@tanstack/react-router";
import { RentSchedule, useRentFeed } from "@/components/fanecto/rent-record";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/landlord/payments")({
  component: () => (
    <RoleGate allow={["landlord"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  useRentFeed();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Payments"
        description="Track requests, agreements and completed rent payments."
      />
      <RentSchedule />
      <PayoutSettings />
    </div>
  );
}

