import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import {
  SettingRow,
  SettingsBack,
  SettingsSection,
} from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPlace } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/account")({
  component: AccountSettings,
});

function AccountSettings() {
  const user = useCurrentFanectoUser();
  const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => setPhone(user?.phone ?? ""), [user?.id, user?.phone]);
  if (!user) return null;
  return (
    <div className="space-y-5">
      <SettingsBack />
      <PageHeader
        title="Manage account"
        description="View your sign-in email and update your phone number."
      />
      <SettingsSection title="Contact details">
        <SettingRow label="Sign-in email" value={user.email} />
        <p className="px-4 pb-3 text-xs text-muted-foreground">
          Changing your login email isn’t available yet.
        </p>
        <SettingRow label="Location" value={formatPlace(user.area, user.city) || "Not set"} />
        <form
          className="space-y-3 border-t p-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (phone.replace(/\D/g, "").length < 10)
              return toast.error("Enter a valid phone number");
            setSaving(true);
            const res = await updateCurrentUser({ phone: phone.trim() });
            setSaving(false);
            if (res.ok) toast.success("Phone number updated");
            else toast.error(res.error ?? "Unable to save phone number");
          }}
        >
          <label htmlFor="phone" className="text-sm font-medium">
            Phone number
          </label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            required
            value={phone}
            disabled={saving}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Button disabled={saving || phone.trim() === (user.phone ?? "")}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </SettingsSection>
    </div>
  );
}
