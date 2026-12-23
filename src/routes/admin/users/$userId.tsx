import { createFileRoute } from "@tanstack/react-router";
import { AdminUserProfilePage } from "@/components/fanecto/admin-user-profile";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/admin/users/$userId")({
  component: function Comp() {
    const { userId } = Route.useParams();
    return (
      <RoleGate allow={["admin"]}>
        <AdminUserProfilePage userId={userId} />
      </RoleGate>
    );
  },
});
