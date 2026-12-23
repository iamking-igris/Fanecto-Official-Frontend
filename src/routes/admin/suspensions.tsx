import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/fanecto/admin-screen";
export const Route = createFileRoute("/admin/suspensions")({
  component: () => <AdminScreen section="suspensions" />,
});
