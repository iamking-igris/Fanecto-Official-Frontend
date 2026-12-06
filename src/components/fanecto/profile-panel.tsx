import { useEffect, useState } from "react";
import { toast } from "sonner";
import { FanectoVerifiedBadge } from "@/components/fanecto/badges";
import { PageHeader } from "@/components/fanecto/page-header";
import { Stars } from "@/components/fanecto/stars";
import { VerificationPill } from "@/components/fanecto/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { formatDate, formatNaira } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { formatFeeRange, validateFeeRange } from "@/lib/fanecto/inspector-onboarding";

export function ProfilePanel() {
  const user = useCurrentFanectoUser();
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

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setBio(user.bio);
    setSchool(user.school ?? "");
    setCampus(user.campus ?? "");
    setArea(user.area);
    setCity(user.city);
  }, [user?.id]);

  if (!user) return null;

  function startEdit() {
    if (!user) return;
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setBio(user.bio);
    setSchool(user.school ?? "");
    setCampus(user.campus ?? "");
    setArea(user.area);
    setCity(user.city);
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
    const res = await updateCurrentUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      bio: bio.trim(),
      school: school.trim() || undefined,
      campus: campus.trim() || undefined,
      area: area.trim(),
      city: city.trim(),
    });
    if (!res.ok) {
      toast.error(res.error ?? "Could not save your profile.");
      return;
    }
    setEditing(false);
    if (res.unsupported?.length) {
      toast.message(
        `Name saved. Not saved to the server (no backend field yet): ${res.unsupported.join(", ")}`,
      );
    } else {
      toast.success("Profile updated");
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <PageHeader
        kicker={ROLE_LABEL[user.role]}
        title="Profile"
        description="Your account summary. Identity documents stay private — National ID numbers are never shown here. Contact and security edits also live under Settings."
      />

      <div className="flex flex-wrap items-start gap-4 rounded-2xl border border-border bg-card p-5">
        <label className="relative size-16 shrink-0 cursor-pointer sm:size-20">
          <img
            src={user.avatar}
            alt=""
            className="size-16 rounded-full object-cover ring-1 ring-border sm:size-20"
          />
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
                canvas.toBlob(async (blob) => {
                  if (!blob) {
                    toast.error("Could not read that image");
                    return;
                  }
                  const resized = new File([blob], "avatar.jpg", { type: "image/jpeg" });
                  const res = await uploadAvatar(resized);
                  if (res.ok) toast.success("Profile photo updated");
                  else toast.error(res.error ?? "Photo upload failed.");
                }, "image/jpeg", 0.85);
              };
              img.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                toast.error("Could not read that image");
              };
              img.src = objectUrl;
            }}
          />
        </label>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="font-display text-2xl font-medium tracking-tight">{user.displayName}</p>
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
            <p className="text-xs text-muted-foreground">Member since {formatDate(user.joinedAt)}</p>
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
              <Input id="fn" className="mt-1.5" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="ln">Last name</Label>
              <Input id="ln" className="mt-1.5" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="bio">About</Label>
            <Textarea id="bio" className="mt-1.5 min-h-24" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          {(user.role === "student" || user.role === "seeker") && (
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
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={saveEdit}>
              Save
            </Button>
            <Button type="button" variant="outline" onClick={cancelEdit}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          {user.bio ? <p className="leading-relaxed text-muted-foreground">{user.bio}</p> : null}
          <div className="grid gap-2 sm:grid-cols-2">
            <Info label="Email" value={user.email} />
            <Info label="Phone" value={user.phone} />
            <Info label="Location" value={`${user.area}, ${user.city}`} />
            {user.school ? (
              <Info label="School" value={`${user.school}${user.campus ? ` · ${user.campus}` : ""}`} />
            ) : null}
          </div>
          {user.serviceAreas?.length ? (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Service areas</p>
              <p className="mt-1">{user.serviceAreas.join(", ")}</p>
            </div>
          ) : null}
          {user.inspectionFee ? (
            <p className="text-muted-foreground">
              Inspection fee {formatNaira(user.inspectionFee)}
              {user.completedInspections != null ? ` · ${user.completedInspections} completed` : ""}
            </p>
          ) : null}
        </div>
      )}

      {user.role === "inspector" ? (
        <section id="pricing" className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <h2 className="font-semibold">Typical inspection fee (optional)</h2>
          <p className="text-sm text-muted-foreground">
            Give students an idea of your usual inspection fees. Leave both blank if you prefer to discuss pricing
            before sending a quote. This range never sets the amount on an actual payment request.
          </p>
          <FeeRangeEditor />
        </section>
      ) : null}

      <p className="text-xs leading-relaxed text-muted-foreground">
        Verification status comes from Fanecto operations review. Fanecto Verified is awarded separately by Fanecto and
        does not prove legal ownership of a property. For password and notification preferences, use Settings.
      </p>
    </div>
  );
}

function FeeRangeEditor() {
  const user = useCurrentFanectoUser()!;
  const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
  const [min, setMin] = useState(
    typeof user.feeRangeMin === "number" ? String(user.feeRangeMin) : "",
  );
  const [max, setMax] = useState(
    typeof user.feeRangeMax === "number" ? String(user.feeRangeMax) : "",
  );
  const published = formatFeeRange(user);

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
          onClick={() => {
            const v = validateFeeRange(min, max);
            if (!v.ok) {
              toast.error(v.error);
              return;
            }
            updateCurrentUser({
              feeRangeMin: v.min,
              feeRangeMax: v.max,
            });
            toast.success(v.min != null ? "Fee range saved" : "Public fee range cleared");
          }}
        >
          Save range
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            setMin("");
            setMax("");
            updateCurrentUser({ feeRangeMin: undefined, feeRangeMax: undefined });
            toast.message("Range cleared");
          }}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-secondary/50 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium break-all">{value}</p>
    </div>
  );
}
