import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/fanecto/admin-screen";
import { z } from "zod";

export const Route = createFileRoute("/admin/agreements/")({
  component: Page,
  validateSearch: z.object({ id: z.string().optional() }),
});

function Page() {
  const { id } = Route.useSearch();
  return <AdminScreen section="agreements" focusId={id} />;
}
