import { usePlatformConfig } from "@/lib/fanecto/use-platform-config";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

export function MaintenanceBanner() {
  const config = usePlatformConfig();
  const user = useCurrentFanectoUser();
  if (!config.maintenanceMode) return null;
  return (
    <div
      role="status"
      className="border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-center text-sm text-amber-950"
    >
      {config.maintenanceMessage ||
        "Fanecto is in maintenance. Some actions may be unavailable."}
      {user?.role === "admin" ? " Admins can still make changes." : ""}
    </div>
  );
}
