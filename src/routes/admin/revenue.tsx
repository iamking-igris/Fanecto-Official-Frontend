import { createFileRoute } from "@tanstack/react-router";
import { AdminRevenuePage } from "@/components/fanecto/admin-revenue";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/revenue")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <AdminRevenuePage />
    </RoleGate>
  ),
});
