import { createFileRoute } from "@tanstack/react-router";
import { Inbox } from "@/components/fanecto/inbox";
import { RoleGate } from "@/components/layout/role-gate";
import { z } from "zod";

const searchSchema = z.object({ c: z.string().optional() });

export const Route = createFileRoute("/landlord/messages")({
  component: Page,
  validateSearch: searchSchema,
});

function Page() {
  const { c } = Route.useSearch();
  return (
    <RoleGate allow={["landlord"]}>
      <Inbox initialId={c} />
    </RoleGate>
  );
}
