import { ReplayTour } from "@/components/layout/dashboard-tour";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { useFanecto } from "@/lib/fanecto/store";

const LOCKED = [
  { label: "Rental platform fee", value: "5% added to rent, excluding caution fees" },
  { label: "Inspection platform fee", value: "20% deducted from the inspector payout" },
  { label: "Roommate connection", value: "₦3,000 paid by the person who wants to connect" },
  { label: "Agent subscriptions", value: "Not part of the product" },
  { label: "Payment provider", value: "Not configured — the backend records mock captures" },
];

export const Route = createFileRoute("/admin/settings")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const resetDemo = useFanecto((s) => s.resetDemo);
  return (
    <div className="max-w-xl space-y-6">
      <PageHeader
        invert
        kicker="Operations"
        title="Settings"
        description="Fees are locked product rules. This console does not let operations rewrite them."
      />
      <ReplayTour />
      <ul className="space-y-2">
        {LOCKED.map((row) => (
          <li key={row.label} className="surface-ops px-4 py-3">
            <p className="text-sm font-medium">{row.label}</p>
            <p className="text-xs text-ops-foreground/60">{row.value}</p>
          </li>
        ))}
      </ul>
      <div className="surface-ops p-5">
        <p className="text-sm">Clear local data</p>
        <p className="mt-1 text-xs text-ops-foreground/60">
          Clears everything this browser stores for the app — drafts, saved homes and dismissed
          prompts. Real records live in the backend, not on this device.
        </p>
        <Button variant="outline" className="mt-4" onClick={() => resetDemo()}>
          Clear local data
        </Button>
      </div>
    </div>
  );
}
