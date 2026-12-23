import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/fanecto/admin-screen";
export const Route = createFileRoute("/admin/audit-logs")({
  component: () => <AdminScreen section="audit-logs" />,
});
