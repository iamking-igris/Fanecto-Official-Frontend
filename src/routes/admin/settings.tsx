import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/fanecto/admin-screen";
export const Route = createFileRoute("/admin/settings")({
  component: () => <AdminScreen section="settings" />,
});
