import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/fanecto/admin-screen";
import { z } from "zod";

export const Route = createFileRoute("/admin/communications")({
  component: Page,
  validateSearch: z.object({
    id: z.string().optional(),
    c: z.string().optional(),
  }),
});

function Page() {
  const { id, c } = Route.useSearch();
  return <AdminScreen section="communications" focusId={id || c} />;
}
