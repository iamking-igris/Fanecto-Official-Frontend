import { createFileRoute } from "@tanstack/react-router";
import { RoleGate } from "@/components/layout/role-gate";
import { AdminBackups } from "@/components/fanecto/admin-backups";

export const Route = createFileRoute("/admin/backups")({
  component: () => <RoleGate allow={["admin"]}><AdminBackups /></RoleGate>,
});
