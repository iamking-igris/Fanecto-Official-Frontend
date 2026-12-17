import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import {
  SettingsBack,
  SettingsSection,
} from "@/components/fanecto/settings-ui";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
import { useAlertBadge } from "@/lib/fanecto/alert-badge";

export const Route = createFileRoute("/settings/notifications")({
  component: NotificationSettings,
});

function NotificationSettings() {
  const user = useCurrentFanectoUser();
  const { enabled, setEnabled } = useAlertBadge(user?.id);
  if (!user) return null;
  return (
    <div className="space-y-5">
      <SettingsBack />
      <PageHeader
        title="Notifications"
        description="Choose how alerts appear in this browser."
      />
      <SettingsSection
        title="In-app alerts"
        description="You can still open the bell to read all your notifications."
      >
        <div className="flex items-center justify-between gap-4 p-4">
          <Label htmlFor="alert-badge">Show unread dot on the bell</Label>
          <Switch
            id="alert-badge"
            checked={enabled}
            onCheckedChange={(value) => {
              if (!setEnabled(value))
                toast.error("This browser could not save your preference.");
            }}
          />
        </div>
      </SettingsSection>
    </div>
  );
}
