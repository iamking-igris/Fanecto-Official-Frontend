import { createFileRoute } from "@tanstack/react-router";
import { AdminDisputesPage } from "@/components/fanecto/admin-disputes";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/disputes/")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <AdminDisputesPage />
    </RoleGate>
  ),
});
