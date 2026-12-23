import { ProfileRating, ProfileRecord, useProvider } from "./provider-profile";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { toast } from "sonner";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import { PageHeader } from "@/components/fanecto/page-header";
import { Stars } from "@/components/fanecto/stars";
import { VerificationPill } from "@/components/fanecto/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { formatDate, formatPlace, initials, formatNaira } from "@/lib/fanecto/format";
import { formatFeeRange, validateFeeRange } from "@/lib/fanecto/inspector-onboarding";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { SettingRow } from "./settings-ui";
import { ServiceAreasEditor } from "./service-areas-editor";
import { normalizeServiceAreas } from "@/lib/fanecto/service-areas";

export function ProfilePanel() {
  const user = useCurrentFanectoUser();
  const provider = user && ["agent","landlord","inspector"].includes(user.role);
  const {data:record,error,retry}=useProvider(provider?user?.id:undefined);
  const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
  const uploadAvatar = useFanecto((s) => s.uploadAvatar);

  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [bio, setBio] = useState("");
  const [school, setSchool] = useState("");
  const [campus, setCampus] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [serviceAreas, setServiceAreas] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  if (!user) return null;
  const showEducation = user.role === "student" || user.role === "seeker";

  function startEdit() {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setBio(user.bio);
    setSchool(user.school ?? "");
    setCampus(user.campus ?? "");
    setArea(user.area);
    setCity(user.city);
    setServiceAreas(user.serviceAreas ?? []);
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
      bio: bio.trim(),
      ...(showEducation ? { school: school.trim(), campus: campus.trim() } : {}),
      area: area.trim(),
      city: city.trim(),
      ...(user?.role === "agent" ? { serviceAreas: normalizeServiceAreas(serviceAreas) } : {}),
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
          <p className="flex min-w-0 items-center gap-1.5 font-display text-2xl font-medium tracking-tight">
            <span className="min-w-0 break-words">{user.displayName}</span>
            <FanectoVerifiedBadge user={user} />
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <VerificationPill status={user.verificationStatus} />
          </div>
          {provider ? (record ? <ProfileRating p={record} /> : error ? <Button variant="ghost" onClick={retry}>Retry job history</Button> : <Skeleton className="h-4 w-24"/>) : user.rating != null && user.reviewCount ? (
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

      {!editing && record && <ProfileRecord p={record} reload={retry}/>}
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
          <div>
            <Label htmlFor="bio">About</Label>
            <Textarea
              id="bio"
              className="mt-1.5 min-h-24"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
          {showEducation && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="school">School</Label>
                <Input id="school" className="mt-1.5" value={school} onChange={(e) => setSchool(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="campus">Campus</Label>
                <Input id="campus" className="mt-1.5" value={campus} onChange={(e) => setCampus(e.target.value)} />
              </div>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="area">Area</Label>
              <Input id="area" className="mt-1.5" value={area} onChange={(e) => setArea(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="city">City</Label>
              <Input id="city" className="mt-1.5" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
          </div>
          {user.role === "agent" ? (
            <ServiceAreasEditor value={serviceAreas} onChange={setServiceAreas} />
          ) : null}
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
          <SettingRow label="Location" value={formatPlace(user.area, user.city) || "Not set"} />
          {user.bio ? <SettingRow label="About" value={user.bio} /> : null}
          {showEducation && user.school ? <SettingRow label="School" value={user.school} /> : null}
          {showEducation && user.campus ? <SettingRow label="Campus" value={user.campus} /> : null}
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

      {user.role === "inspector" ? (
        <section id="pricing" className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Typical inspection fee (optional)</h2>
          <p className="text-sm text-muted-foreground">
            Give students an idea of your usual inspection fees. Leave both blank if you prefer to discuss pricing
            before sending a quote. This range never sets the amount on an actual payment request.
            Students pay the quoted fee. Fanecto deducts 20% from that fee, and you receive 80%.
          </p>
          <FeeRangeEditor />
        </section>
      ) : null}
    </div>
  );
}

function FeeRangeEditor() {
  const user = useCurrentFanectoUser()!;
  const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
  const [min, setMin] = useState(typeof user.feeRangeMin === "number" ? String(user.feeRangeMin) : "");
  const [max, setMax] = useState(typeof user.feeRangeMax === "number" ? String(user.feeRangeMax) : "");
  const [saving, setSaving] = useState(false);
  const published = formatFeeRange(user);

  async function persist(nextMin: number | null, nextMax: number | null) {
    setSaving(true);
    const res = await updateCurrentUser({ feeRangeMin: nextMin, feeRangeMax: nextMax });
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error ?? "Could not save the fee range");
      return;
    }
    toast.success(nextMin != null ? "Fee range saved" : "Public fee range cleared");
  }

  return (
    <div className="space-y-3">
      {published ? (
        <p className="text-sm">
          Published: <span className="font-medium">{published}</span>
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">No public range — students see “Fee discussed before booking”.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="fee-min">Minimum (₦)</Label>
          <Input
            id="fee-min"
            className="mt-1.5"
            inputMode="numeric"
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 15000"
          />
        </div>
        <div>
          <Label htmlFor="fee-max">Maximum (₦)</Label>
          <Input
            id="fee-max"
            className="mt-1.5"
            inputMode="numeric"
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
            placeholder="e.g. 35000"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          disabled={saving}
          onClick={() => {
            const v = validateFeeRange(min, max);
            if (!v.ok) {
              toast.error(v.error);
              return;
            }
            void persist(v.min ?? null, v.max ?? null);
          }}
        >
          {saving ? "Saving…" : "Save range"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={saving}
          onClick={() => {
            setMin("");
            setMax("");
            void persist(null, null);
          }}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}
