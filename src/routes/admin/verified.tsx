import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen } from "@/components/fanecto/admin-screen";
export const Route = createFileRoute("/admin/verified")({
  component: () => <AdminScreen section="verified" />,
});
