import { createFileRoute } from "@tanstack/react-router";
import { AdminAnalyticsPage } from "@/components/fanecto/admin-analytics";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/analytics")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <AdminAnalyticsPage />
    </RoleGate>
  ),
});
