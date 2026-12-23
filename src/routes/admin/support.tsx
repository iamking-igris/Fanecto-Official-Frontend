import { createFileRoute } from "@tanstack/react-router";
import { AdminSupportPage } from "@/components/fanecto/admin-support";
import { RoleGate } from "@/components/layout/role-gate";
import { z } from "zod";

const searchSchema = z.object({ ticket: z.string().optional() });

export const Route = createFileRoute("/admin/support")({
  component: Page,
  validateSearch: searchSchema,
});

function Page() {
  const { ticket } = Route.useSearch();
  return (
    <RoleGate allow={["admin"]}>
      <AdminSupportPage initialTicketId={ticket} />
    </RoleGate>
  );
}
