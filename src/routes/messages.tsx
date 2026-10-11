import { createFileRoute } from "@tanstack/react-router";
import { Inbox } from "@/components/fanecto/inbox";
import { RoleGate } from "@/components/layout/role-gate";
import { z } from "zod";

const searchSchema = z.object({ c: z.string().optional() });

export const Route = createFileRoute("/messages")({
  component: MessagesRoute,
  validateSearch: searchSchema,
});

function MessagesRoute() {
  const { c } = Route.useSearch();
  return (
    <RoleGate allow={["student", "seeker"]}>
      <Inbox initialId={c} />
    </RoleGate>
  );
}
