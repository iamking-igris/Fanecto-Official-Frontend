import { createFileRoute, Outlet } from "@tanstack/react-router";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/settings")({
  component: SettingsLayout,
});

function SettingsLayout() {
  return (
    <RoleGate allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}>
      <div className="mx-auto max-w-2xl pb-10">
        <Outlet />
      </div>
    </RoleGate>
  );
}
