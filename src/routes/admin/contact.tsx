import { createFileRoute } from "@tanstack/react-router";
import { RoleGate } from "@/components/layout/role-gate";
import { AdminContactPage } from "@/components/fanecto/admin-contact";

export const Route = createFileRoute("/admin/contact")({
  component: () => <RoleGate allow={["admin"]}><AdminContactPage /></RoleGate>,
});
