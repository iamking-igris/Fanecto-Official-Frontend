import { createFileRoute } from "@tanstack/react-router";
import { Queue } from "@/components/fanecto/admin-queue";
import { RoleGate } from "@/components/layout/role-gate";
export const Route = createFileRoute("/admin/reviews")({
  component: () => (
    <RoleGate allow={["admin"]}>
      <Queue kind="reviews" />
    </RoleGate>
  ),
});
