import { createFileRoute } from "@tanstack/react-router";
import { AdminSettingsPage } from "@/components/fanecto/admin-settings-page";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/settings")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <AdminSettingsPage />
    </RoleGate>
  ),
});
