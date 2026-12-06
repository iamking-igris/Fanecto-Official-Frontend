import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/fanecto/page-header";
import { SettingsBack, SettingsSection } from "@/components/fanecto/settings-ui";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { NotificationPreferences } from "@/lib/fanecto/types";

export const Route = createFileRoute("/settings/notifications")({
  component: NotificationSettings,
});

const defaults = (): NotificationPreferences => ({
  emailTransactional: true,
  emailMarketing: false,
  pushMessages: true,
  pushPayments: true,
  pushInspections: true,
});

function NotificationSettings() {
  const user = useCurrentFanectoUser();
  const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
  const [prefs, setPrefs] = useState<NotificationPreferences>(defaults());

  useEffect(() => {
    if (!user) return;
    setPrefs(user.notificationPreferences ?? defaults());
  }, [user?.id]);

  if (!user) return null;

  function save(next: NotificationPreferences) {
    setPrefs(next);
    // Device-level preference only — the backend has no notification-preference
    // column, so this is stored locally and never claimed as a server save.
    void updateCurrentUser({ notificationPreferences: next });
  }

  const rows = [
    ["emailTransactional", "Email for payments and inspections"],
    ["emailMarketing", "Product updates by email"],
    ["pushMessages", "New messages"],
    ["pushPayments", "Payment updates"],
    ["pushInspections", "Inspection updates"],
  ] as const;

  return (
    <div className="space-y-6">
      <SettingsBack />
      <PageHeader title="Notifications" description="Choose what you hear about on this device." />
      <SettingsSection title="Alerts">
        <div className="divide-y divide-border">
          {rows.map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-4 px-4 py-3.5">
              <Label htmlFor={key} className="cursor-pointer font-normal leading-snug">
                {label}
              </Label>
              <Switch id={key} checked={prefs[key]} onCheckedChange={(v) => save({ ...prefs, [key]: v })} />
            </div>
          ))}
        </div>
      </SettingsSection>
    </div>
  );
}
