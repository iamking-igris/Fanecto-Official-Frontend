import { PayoutSettings } from "@/components/fanecto/payout-settings";
import { createFileRoute } from "@tanstack/react-router";
import { RoleGate } from "@/components/layout/role-gate";
import { PageHeader } from "@/components/fanecto/page-header";

export const Route = createFileRoute("/inspector/payouts")({
  component: () => (
    <RoleGate allow={["inspector"]}>
      <div className="mx-auto max-w-2xl space-y-6">
        <PageHeader kicker="Inspection earnings" title="Bank account & payouts" description="Completed reports are reviewed before test payouts are released." />
        <PayoutSettings />
      </div>
    </RoleGate>
  ),
});
