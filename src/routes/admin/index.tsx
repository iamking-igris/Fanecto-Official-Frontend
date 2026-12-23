import { createFileRoute } from "@tanstack/react-router";
import { AdminOverviewPage } from "@/components/fanecto/admin-overview";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <AdminOverviewPage />
    </RoleGate>
  ),
});
