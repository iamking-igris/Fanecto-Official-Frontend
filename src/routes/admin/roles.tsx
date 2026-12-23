import { createFileRoute } from "@tanstack/react-router";
import { AdminAdminsPage } from "@/components/fanecto/admin-admins";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/roles")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <AdminAdminsPage />
    </RoleGate>
  ),
});
