import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { Field, SettingRow, SettingsBack, SettingsSection } from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/account")({
  component: AccountSettings,
});

function AccountSettings() {
  const user = useCurrentFanectoUser();
  const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) return;
    setEmail(user.email);
    setPhone(user.phone);
    setArea(user.area);
    setCity(user.city);
  }, [user?.id]);

  if (!user) return null;

  async function save() {
    const err: Record<string, string> = {};
    if (!email.trim() || !email.includes("@")) err.email = "Enter a valid email";
    if (!phone.trim() || phone.replace(/\D/g, "").length < 10) err.phone = "Enter a valid phone number";
    setErrors(err);
    if (Object.keys(err).length) return;
    const res = await updateCurrentUser({
      email: email.trim(),
      phone: phone.trim(),
      area: area.trim(),
      city: city.trim(),
    });
    if (!res.ok) {
      toast.error(res.error ?? "Could not save your account details.");
      return;
    }
    setEditing(false);
    // Phone is stored server-side; email/area/city have no backend column yet.
    if (res.unsupported?.length) {
      toast.message(
        `Saved phone. Not saved to the server (no backend field yet): ${res.unsupported.join(", ")}`,
      );
    } else {
      toast.success("Account details saved");
    }
  }

  return (
    <div className="space-y-6">
      <SettingsBack />
      <PageHeader title="Account" description="Contact details for your Fanecto account." />
      <SettingsSection title="Contact">
        {!editing ? (
          <div className="divide-y divide-border">
            <SettingRow label="Email" value={user.email} />
            <SettingRow label="Phone" value={user.phone} />
            <SettingRow label="Location" value={`${user.area || "—"}, ${user.city || "—"}`} />
            <div className="px-4 py-3">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
                Edit account
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-4">
            <Field label="Email" error={errors.email}>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Phone" error={errors.phone}>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Area">
                <Input value={area} onChange={(e) => setArea(e.target.value)} />
              </Field>
              <Field label="City">
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </Field>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={save}>
                Save
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setEditing(false);
                  setEmail(user.email);
                  setPhone(user.phone);
                  setArea(user.area);
                  setCity(user.city);
                  setErrors({});
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </SettingsSection>
    </div>
  );
}
