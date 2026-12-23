import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/fanecto/admin-screen";
export const Route = createFileRoute("/admin/support")({
  component: () => <AdminScreen section="support" />,
});
