import { createFileRoute } from "@tanstack/react-router";
import { MyDisputeDetailPage } from "@/components/fanecto/my-disputes";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/disputes/$disputeId")({
  component: Page,
});

function Page() {
  const { disputeId } = Route.useParams();
  return (
    <RoleGate allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
      <MyDisputeDetailPage disputeId={disputeId} />
    </RoleGate>
  );
}
