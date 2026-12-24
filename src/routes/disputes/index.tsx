import { createFileRoute } from "@tanstack/react-router";
import { MyDisputesPage } from "@/components/fanecto/my-disputes";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/disputes/")({
  component: () => (
    <RoleGate allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
      <MyDisputesPage />
    </RoleGate>
  ),
});
