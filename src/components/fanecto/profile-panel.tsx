import { useState } from "react";
import { toast } from "sonner";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import { PageHeader } from "@/components/fanecto/page-header";
import { Stars } from "@/components/fanecto/stars";
import { VerificationPill } from "@/components/fanecto/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { formatDate, initials, formatNaira } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { SettingRow } from "./settings-ui";

export function ProfilePanel() {
  const user = useCurrentFanectoUser();
  const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
  const uploadAvatar = useFanecto((s) => s.uploadAvatar);

  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [saving, setSaving] = useState(false);
  if (!user) return null;

  function startEdit() {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
  }

  async function saveEdit() {
    if (!firstName.trim() || !lastName.trim()) {
      toast.error("First and last name are required");
      return;
    }
    setSaving(true);
    const res = await updateCurrentUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      displayName: (firstName.trim() + " " + lastName.trim()).slice(0, 200),
    });
    setSaving(false);
    if (!res.ok) return toast.error(res.error ?? "Unable to save name");
    setEditing(false);
    toast.success("Profile updated");
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-background text-foreground p-3 sm:p-5 space-y-5 [overflow-wrap:anywhere]">
      <PageHeader
        kicker={ROLE_LABEL[user.role]}
        title="Profile"
        description="Update your name and photo. Contact details are in Settings."
      />

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-card p-4 sm:p-6">
        <label className="relative size-16 shrink-0 cursor-pointer sm:size-20">
          <Avatar className="size-full">
            <AvatarImage src={user.avatar} alt="" />
            <AvatarFallback>{initials(user.displayName)}</AvatarFallback>
          </Avatar>
          <span className="absolute inset-x-0 bottom-0 rounded-b-full bg-charcoal/70 py-0.5 text-center text-[10px] font-medium text-white">
            Edit
          </span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label="Change profile photo"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (!file.type.startsWith("image/")) {
                toast.error("Choose an image");
                return;
              }
              if (file.size > 8_000_000) {
                toast.error("That image is too large");
                return;
              }
              const objectUrl = URL.createObjectURL(file);
              const img = new Image();
              img.onload = () => {
                const size = 256;
                const canvas = document.createElement("canvas");
                canvas.width = size;
                canvas.height = size;
                const ctx = canvas.getContext("2d");
                if (!ctx) {
                  URL.revokeObjectURL(objectUrl);
                  return;
                }
                const side = Math.min(img.width, img.height);
                ctx.drawImage(
                  img,
                  (img.width - side) / 2,
                  (img.height - side) / 2,
                  side,
                  side,
                  0,
                  0,
                  size,
                  size,
                );
                URL.revokeObjectURL(objectUrl);
                // Real upload: presign → PUT bytes → avatar_object_key on the
                // profile. The server's returned avatar_url is what renders.
                canvas.toBlob(
                  async (blob) => {
                    if (!blob) {
                      toast.error("Could not read that image");
                      return;
                    }
                    const resized = new File([blob], "avatar.jpg", {
                      type: "image/jpeg",
                    });
                    const res = await uploadAvatar(resized);
                    if (res.ok) toast.success("Profile photo updated");
                    else toast.error(res.error ?? "Photo upload failed.");
                  },
                  "image/jpeg",
                  0.85,
                );
              };
              img.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                toast.error("Could not read that image");
              };
              img.src = objectUrl;
            }}
          />
        </label>
        <div className="min-w-0 flex-1 basis-36 space-y-2">
          <p className="font-display text-2xl font-medium tracking-tight">
            {user.displayName}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <VerificationPill status={user.verificationStatus} />
            <FanectoVerifiedBadge user={user} />
          </div>
          {user.rating != null && user.reviewCount ? (
            <Stars value={user.rating} count={user.reviewCount} />
          ) : (
            <p className="text-sm text-muted-foreground">No reviews yet</p>
          )}
          {user.joinedAt ? (
            <p className="text-xs text-muted-foreground">
              Member since {formatDate(user.joinedAt)}
            </p>
          ) : null}
        </div>
        {!editing ? (
          <Button variant="outline" size="sm" onClick={startEdit}>
            Edit profile
          </Button>
        ) : null}
      </div>

      {editing ? (
        <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Edit profile</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="fn">First name</Label>
              <Input
                id="fn"
                maxLength={100}
                className="mt-1.5"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="ln">Last name</Label>
              <Input
                id="ln"
                maxLength={100}
                className="mt-1.5"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={saving} onClick={saveEdit}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={cancelEdit}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <section className="divide-y rounded-2xl border bg-card">
          <SettingRow label="First name" value={user.firstName || "—"} />
          <SettingRow label="Last name" value={user.lastName || "—"} />
          <SettingRow label="Account type" value={ROLE_LABEL[user.role]} />
          {user.school && <SettingRow label="School" value={user.school} />}
          {user.serviceAreas?.length ? (
            <SettingRow
              label="Service areas"
              value={user.serviceAreas.join(", ")}
            />
          ) : null}
          {user.inspectionFee ? (
            <SettingRow
              label="Inspection fee"
              value={formatNaira(user.inspectionFee)}
            />
          ) : null}
        </section>
      )}
    </div>
  );
}
