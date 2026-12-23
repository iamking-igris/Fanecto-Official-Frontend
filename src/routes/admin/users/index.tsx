import { createFileRoute } from "@tanstack/react-router";
import { AdminUsersPage } from "@/components/fanecto/admin-users";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/users/")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <AdminUsersPage />
    </RoleGate>
  ),
});
