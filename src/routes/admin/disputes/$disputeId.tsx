import { createFileRoute } from "@tanstack/react-router";
import { AdminDisputeDetailPage } from "@/components/fanecto/admin-dispute-detail";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/disputes/$disputeId")({
  component: Page,
});

function Page() {
  const { disputeId } = Route.useParams();
  return (
    <RoleGate allow={["admin"]}>
      <AdminDisputeDetailPage disputeId={disputeId} />
    </RoleGate>
  );
}
