import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import {
  SettingsBack,
  SettingsSection,
} from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/security")({
  component: SecuritySettings,
});
function SecuritySettings() {
  const signOut = useFanecto((s) => s.signOut);
  const reset = useFanecto((s) => s.resetDemo);
  const navigate = useNavigate();
  return (
    <div className="space-y-5">
      <SettingsBack />
      <PageHeader title="Security" />
      <SettingsSection
        title="Current session"
        description="Log out when you finish using a shared device."
      >
        <div className="flex flex-wrap gap-3 p-4">
          <Button
            onClick={() => {
              signOut();
              void navigate({ to: "/login" });
            }}
          >
            Log out
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (window.confirm("Clear local Fanecto data and sign out?")) {
                reset();
                signOut();
                void navigate({ to: "/login" });
              }
            }}
          >
            Clear local data
          </Button>
        </div>
      </SettingsSection>
      <p className="text-sm text-muted-foreground">
        Password changes and account deletion are currently unavailable.
      </p>
    </div>
  );
}
