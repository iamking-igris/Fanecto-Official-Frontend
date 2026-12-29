import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getEmailPreferences, updateEmailPreferences, resendEmailVerification, type EmailPreferences } from "@/api/services/auth";
import { toast } from "sonner";
import { DevicePushSettings } from "@/components/fanecto/device-push";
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
  const [email, setEmail] = useState<EmailPreferences | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setEmail(null);
    setFailed(false);
    if (user?.id) getEmailPreferences().then(result => { if (active) setEmail(result); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [user?.id]);
  const refreshEmail = async () => {
    try { setEmail(await getEmailPreferences()); setFailed(false); } catch { setFailed(true); }
  };
  if (!user) return null;
  return (
    <div className="space-y-5">
      <SettingsBack />
      <PageHeader
        title="Notifications"
        description="Manage browser alerts and emails sent to your account."
      />
      <DevicePushSettings key={user.id} userId={user.id} />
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
      <SettingsSection title="Email updates" description="Security emails remain enabled. Activity updates are delivered once your email is verified.">
        {email ? <>
          <div className="flex items-center justify-between gap-4 p-4">
            <Label htmlFor="email-updates">Activity, transaction and important announcement emails</Label>
            <Switch id="email-updates" checked={email.enabled} disabled={busy} onCheckedChange={async value => {
              setBusy(true);
              try { setEmail(await updateEmailPreferences(value)); } catch { toast.error("Could not save your preference."); } finally { setBusy(false); }
            }}/>
          </div>
          <div className="border-t p-4 space-y-2">
            <p className="text-sm font-medium">{email.verified ? "Email verified" : "Email not verified"}</p>
            <p className="text-sm text-muted-foreground break-all">{user.email}</p>
            {!email.available ? <p className="text-sm text-muted-foreground">Email delivery is not configured yet.</p> : !email.verified && <>
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={async () => {
                setBusy(true);
                try { await resendEmailVerification(); toast.success("Check your inbox for a verification link."); } catch { toast.error("Could not request a verification link."); } finally { setBusy(false); }
              }}>Send verification link</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => void refreshEmail()}>Refresh status</Button>
            </>}
          </div>
        </> : <div className="p-4 text-sm text-muted-foreground">{failed ? <Button variant="outline" onClick={() => void refreshEmail()}>Retry loading email settings</Button> : "Loading email settings…"}</div>}
      </SettingsSection>
    </div>
  );
}
