import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getPresenceSettings, savePresenceSettings } from "@/api/services/presence";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { changePassword } from "@/api/services/auth";
import { isApiError, parseFieldErrors } from "@/api/errors";
import { PageHeader } from "@/components/fanecto/page-header";
import {
  SettingsBack,
  SettingsSection,
} from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/security")({
  component: SecuritySettings,
});
function SecuritySettings() {
  const signOut = useFanecto((s) => s.signOut);
  const reset = useFanecto((s) => s.resetDemo);
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const [presenceVisible, setPresenceVisible] = useState<boolean | null>(null);
  const [presenceBusy, setPresenceBusy] = useState(false);
  const [presenceError, setPresenceError] = useState(false);
  const [presenceRetry, setPresenceRetry] = useState(0);
  const sessionId = useFanecto(s => s.sessionUserId);
  useEffect(() => {
    let cancelled = false;
    setPresenceVisible(null);
    setPresenceError(false);
    if (!sessionId) return;
    getPresenceSettings().then(value => { if (!cancelled) setPresenceVisible(value.visible); })
      .catch(() => { if (!cancelled) setPresenceError(true); });
    return () => { cancelled = true; };
  }, [sessionId, presenceRetry]);

  async function updatePresence(visible: boolean) {
    setPresenceBusy(true);
    try {
      const value = await savePresenceSettings(visible);
      setPresenceVisible(value.visible);
      toast.success(value.visible ? "Chat presence visible" : "Chat presence hidden");
    } catch { toast.error("Could not save chat privacy. Try again."); }
    finally { setPresenceBusy(false); }
  }

  async function onChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (nextPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (nextPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setSaving(true);
    try {
      await changePassword({ currentPassword, newPassword: nextPassword });
      setCurrentPassword("");
      setNextPassword("");
      setConfirmPassword("");
      toast.success("Password updated");
    } catch (err) {
      const detail = isApiError(err) ? parseFieldErrors(err.raw)[0]?.message : undefined;
      if (isApiError(err) && err.status === 400) {
        toast.error(detail || "Current password is incorrect.");
      } else {
        toast.error(detail || (isApiError(err) ? err.message : "Could not change your password."));
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <SettingsBack />
      <PageHeader title="Security" description="Update your password. Account deletion isn’t available yet." />
      <SettingsSection title="Password" description="Use your current password to set a new one.">
        <form className="space-y-3 p-4" onSubmit={(e) => void onChangePassword(e)}>
          <div>
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              required
              className="mt-1.5"
              value={currentPassword}
              disabled={saving}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              className="mt-1.5"
              value={nextPassword}
              disabled={saving}
              onChange={(e) => setNextPassword(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              className="mt-1.5"
              value={confirmPassword}
              disabled={saving}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button disabled={saving}>{saving ? "Updating…" : "Update password"}</Button>
        </form>
      </SettingsSection>
      <SettingsSection title="Chat privacy" description="Choose whether people in your chats can see your activity.">
        <div className="flex items-center justify-between gap-4 p-4">
          <div>
            <Label htmlFor="presence-visible">Show online status and last seen</Label>
            <p className="mt-1 text-xs text-muted-foreground">Turning this off also hides your typing and recording indicators, and other users’ presence from you.</p>
          </div>
          {presenceError ? <Button size="sm" variant="outline" onClick={() => setPresenceRetry(n => n + 1)}>Retry</Button> :
            <Switch id="presence-visible" disabled={presenceVisible === null || presenceBusy}
              checked={presenceVisible === true} onCheckedChange={value => void updatePresence(value)} />}
        </div>
      </SettingsSection>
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
    </div>
  );
}

