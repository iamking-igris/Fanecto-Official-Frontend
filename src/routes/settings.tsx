import { createFileRoute, Outlet } from "@tanstack/react-router";
import { RoleGate } from "@/components/layout/role-gate";

export const Route = createFileRoute("/settings")({
  component: SettingsLayout,
});

function SettingsLayout() {
  return (
    <RoleGate
      allow={["student", "seeker", "landlord", "agent", "inspector", "admin"]}
    >
      <div className="mx-auto max-w-2xl rounded-2xl bg-background text-foreground p-3 sm:p-5 pb-10">
        <Outlet />
      </div>
    </RoleGate>
  );
}
