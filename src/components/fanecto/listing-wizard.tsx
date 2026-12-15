import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LocationPicker } from "@/components/fanecto/location-picker";
import { PageHeader } from "@/components/fanecto/page-header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AMENITIES, PROPERTY_TYPES } from "@/lib/fanecto/constants";
import { hasValidCoordinates, locationValidationMessage, type PinUpdate } from "@/lib/fanecto/location";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { Property, PropertyType } from "@/lib/fanecto/types";

const STEPS = ["Basics", "Location", "Pricing & units", "Details", "Photos", "Review"];

/** A photo already uploaded through the presign pipeline (object_key + preview). */
interface WizardImage {
  key: string;
  url: string;
}

export function ListingWizard({ mode }: { mode: "landlord" | "agent" }) {
  const user = useCurrentFanectoUser();
  const publishListing = useFanecto((s) => s.publishListing);
  const uploadPropertyImage = useFanecto((s) => s.uploadPropertyImage);
  const saveListingDraft = useFanecto((s) => s.saveListingDraft);
  const landlords = useFanecto((s) => s.users.filter((u) => u.role === "landlord"));
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [landlordId, setLandlordId] = useState(landlords[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<PropertyType>("self-contain");
  const [city, setCity] = useState("Lagos");
  const [area, setArea] = useState("Yaba");
  /** Full address of the property — persisted as the backend's `address_line`. */
  const [addressHint, setAddressHint] = useState("");
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  /** Google's canonical address. Not cleared when the landlord edits the input. */
  const [formattedAddress, setFormattedAddress] = useState<string | undefined>(undefined);
  /** Selected suggestion. Cleared when the pin is dragged, clicked, or replaced. */
  const [googlePlaceId, setGooglePlaceId] = useState<string | undefined>(undefined);
  /** The landlord pressed "Use this pin" for the current coordinates. */
  const [pinConfirmed, setPinConfirmed] = useState(false);
  /** Blocking message set when Continue / Publish is attempted too early. */
  const [locationError, setLocationError] = useState<string | null>(null);
  const [annualRent, setAnnualRent] = useState("800000");
  const [estateCharge, setEstateCharge] = useState("0");
  const [totalUnits, setTotalUnits] = useState("1");
  const [availableUnits, setAvailableUnits] = useState("1");
  const [bedrooms, setBedrooms] = useState("1");
  const [bathrooms, setBathrooms] = useState("1");
  const [description, setDescription] = useState("");
  const [amenities, setAmenities] = useState<string[]>(["Prepaid meter"]);
  const [images, setImages] = useState<WizardImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState("");

  const addressText = addressHint.trim();
  const pinReady = hasValidCoordinates(latitude, longitude);
  /** Continue and Publish both require: address + valid pin + explicit confirm. */
  const locationReady = addressText.length > 0 && pinReady && pinConfirmed;

  // Once the location becomes complete, retire the message that blocked it.
  useEffect(() => {
    if (locationError && locationReady) setLocationError(null);
  }, [locationError, locationReady]);

  if (mode === "agent" && user?.verificationStatus !== "verified") {
    return (
      <PageHeader
        kicker="Gated"
        title="Verification required"
        description="Only verified agents can publish eligible listings. Complete verification first."
      />
    );
  }

  const total = Math.max(1, Number(totalUnits) || 1);
  const available = Math.min(total, Math.max(0, Number(availableUnits) || 0));
  const occupied = total - available;

  const payload = {
    title: title || "Untitled listing",
    type,
    bedrooms: Number(bedrooms) || 1,
    bathrooms: Number(bathrooms) || 1,
    toilets: Number(bathrooms) || 1,
    city,
    area,
    state: city === "Abuja" ? "FCT" : city,
    addressHint: addressText || area,
    latitude: pinReady ? latitude : undefined,
    longitude: pinReady ? longitude : undefined,
    formattedAddress,
    googlePlaceId,
    locationConfirmed: pinReady && pinConfirmed,
    annualRent: Number(annualRent) || 0,
    serviceCharge: Number(estateCharge) || undefined,
    totalUnits: total,
    availableUnits: available,
    availableFrom: "2026-11-01",
    landlordId: mode === "landlord" ? user?.id ?? "" : landlordId,
    agentId: mode === "agent" ? user?.id : undefined,
    description: description || "Details to be confirmed at inspection.",
    amenities,
    images: images.map((img) => img.url),
    videoUrl: videoUrl || undefined,
    furnished: "unfurnished" as const,
    // Photos are linked to the listing after publish by object_key.
    imageKeys: images.map((img) => img.key),
  };

  const canContinueFromPhotos = images.length >= 4 && !uploading;

  async function addFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const nonImages = files.filter((f) => !f.type.startsWith("image/"));
    const imageFiles = files.filter((f) => f.type.startsWith("image/"));
    if (imageFiles.length === 0) {
      setUploadError("Choose image files (JPEG, PNG or WebP).");
      return;
    }
    setUploading(true);
    setUploadError(null);
    const added: WizardImage[] = [];
    const failures: string[] = nonImages.map((f) => `${f.name}: not an image.`);
    for (const file of imageFiles) {
      const res = await uploadPropertyImage(file);
      if (res.ok && res.key) added.push({ key: res.key, url: res.url || "" });
      else failures.push(`${file.name}: ${res.error ?? "upload failed."}`);
    }
    if (added.length) setImages((prev) => [...prev, ...added]);
    setUploading(false);
    if (failures.length) setUploadError(failures.join(" "));
  }

  /**
   * Editing the typed address invalidates the confirmed pin.
   * Google's formatted address and the selected place id stay: the pin has
   * not moved, and a later edit must not erase the canonical string.
   */
  function handleAddressChange(value: string) {
    setAddressHint(value);
    setPinConfirmed(false);
    setLocationError(null);
  }

  /** Every pin move (drag or map tap) clears confirmation — never silent. */
  function handlePinChange(coords: PinUpdate) {
    setLatitude(coords.latitude);
    setLongitude(coords.longitude);
    if (coords.formattedAddress === null) setFormattedAddress(undefined);
    else if (coords.formattedAddress) setFormattedAddress(coords.formattedAddress);
    if (coords.googlePlaceId === null) setGooglePlaceId(undefined);
    else if (coords.googlePlaceId) setGooglePlaceId(coords.googlePlaceId);
    setPinConfirmed(false);
    setLocationError(null);
  }

  function handlePinConfirm() {
    setPinConfirmed(true);
    setLocationError(null);
  }

  function handleContinue() {
    if (step === 1) {
      const message = locationValidationMessage({
        addressText,
        pinReady,
        confirmed: pinConfirmed,
      });
      if (message) {
        setLocationError(message);
        toast.error(message);
        return;
      }
    }
    setStep((s) => s + 1);
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        kicker={STEPS[step]}
        title={mode === "agent" ? "New authorised listing" : "List a property"}
        description={`Step ${step + 1} of ${STEPS.length}. Homes first — complete the facts a seeker needs before photos.`}
      />
      <Progress value={((step + 1) / STEPS.length) * 100} className="mt-4" />

      <div className="mt-6 space-y-4">
        {step === 0 && (
          <>
            {mode === "agent" ? (
              <div>
                <Label>Landlord who authorised this listing</Label>
                <Select value={landlordId} onValueChange={setLandlordId}>
                  <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {landlords.map((l) => (
                      <SelectItem key={l.id} value={l.id}>{l.displayName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <div>
              <Label>Title</Label>
              <Input className="mt-1.5" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Bright self-contain near UNILAG gate" />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as PropertyType)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <LocationPicker
              address={addressHint}
              onAddressChange={handleAddressChange}
              latitude={latitude}
              longitude={longitude}
              confirmed={pinConfirmed}
              onPinChange={handlePinChange}
              onConfirm={handlePinConfirm}
              error={locationError}
              onLocationFieldsChange={(fields) => {
                if (fields.city) setCity(fields.city);
                if (fields.area) setArea(fields.area);
                setPinConfirmed(false);
              }}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>City</Label>
                <Input className="mt-1.5" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <Label>Area</Label>
                <Input className="mt-1.5" value={area} onChange={(e) => setArea(e.target.value)} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              City and area drive browse filters. The confirmed pin is public on the listing —
              students and inspectors use it for directions and transport quotes.
            </p>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <Label>Annual rent (₦)</Label>
              <Input className="mt-1.5" value={annualRent} onChange={(e) => setAnnualRent(e.target.value)} inputMode="numeric" />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Show annual rent only. Fanecto&apos;s 5% platform fee is applied at rental checkout — not here.
              </p>
            </div>
            <div>
              <Label>Estate / service charge (₦, optional)</Label>
              <Input className="mt-1.5" value={estateCharge} onChange={(e) => setEstateCharge(e.target.value)} inputMode="numeric" />
              <p className="mt-1.5 text-xs text-muted-foreground">Landlord or estate charge only. This is not a Fanecto fee.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Total units</Label>
                <Input className="mt-1.5" value={totalUnits} onChange={(e) => {
                  setTotalUnits(e.target.value);
                  const t = Math.max(1, Number(e.target.value) || 1);
                  if (Number(availableUnits) > t) setAvailableUnits(String(t));
                }} inputMode="numeric" />
              </div>
              <div>
                <Label>Available units</Label>
                <Input className="mt-1.5" value={availableUnits} onChange={(e) => setAvailableUnits(e.target.value)} inputMode="numeric" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Occupied units (calculated): <span className="font-medium text-foreground">{occupied}</span>.
              You can update availability later; units may be rented outside Fanecto.
            </p>
          </>
        )}

        {step === 3 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Bedrooms</Label>
                <Input className="mt-1.5" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} />
              </div>
              <div>
                <Label>Bathrooms</Label>
                <Input className="mt-1.5" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea className="mt-1.5" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Honest description of the unit, utilities, and neighbourhood." />
            </div>
            <fieldset>
              <legend className="text-sm font-medium">Amenities</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {AMENITIES.map((a) => (
                  <label key={a} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={amenities.includes(a)}
                      onCheckedChange={(c) =>
                        setAmenities((prev) => (c ? [...prev, a] : prev.filter((x) => x !== a)))
                      }
                    />
                    {a}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div>
              <Label>Photos (minimum 4)</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                At least 4 clear photos of the actual unit. Photos upload to Fanecto and are attached
                to the listing when you publish. Maximum 1 short video optional.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {images.map((img, i) => (
                  <div key={img.key} className="relative">
                    {img.url ? (
                      <img src={img.url} alt="" className="media h-28 w-full rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-28 w-full items-center justify-center rounded-lg bg-secondary text-xs text-muted-foreground">
                        Uploaded
                      </div>
                    )}
                    <button
                      type="button"
                      className="absolute right-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white"
                      onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                {uploading ? (
                  <div className="flex h-28 w-full items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                    Uploading…
                  </div>
                ) : null}
              </div>
              <div className="mt-3">
                <Input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={(e) => {
                    void addFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
              </div>
              {uploadError ? <p className="mt-2 text-sm text-destructive">{uploadError}</p> : null}
              {images.length < 4 && !uploading ? (
                <p className="text-sm text-destructive">Add at least {4 - images.length} more photo(s).</p>
              ) : null}
            </div>
            <div>
              <Label>Video URL (optional, max 1)</Label>
              <Input className="mt-1.5" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="Optional short tour video URL" />
              <p className="mt-1 text-xs text-muted-foreground">
                The backend has no video field yet — this URL is not saved with the listing.
              </p>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-3 rounded-xl bg-secondary p-4 text-sm">
            <p className="font-medium text-base">{payload.title}</p>
            <p className="break-words">{addressText || "Full address not set yet"}</p>
            <p>{payload.area}, {payload.city} · ₦{payload.annualRent.toLocaleString("en-NG")} / year</p>
            <p className={locationReady ? "text-xs text-success" : "text-xs text-destructive"}>
              {locationReady
                ? "Location confirmed — full address and public pin are set."
                : "Location incomplete: enter the full address and confirm the map pin before publishing."}
            </p>
            <p>Units: {available} available of {total} total ({occupied} occupied)</p>
            <p>{images.length} photos{videoUrl ? " · 1 video" : ""}</p>
            {(payload.serviceCharge ?? 0) > 0 || total > 1 || available < total || videoUrl ? (
              <p className="text-xs text-muted-foreground">
                The backend has no field for yet (won&apos;t be saved):{" "}
                {[
                  (payload.serviceCharge ?? 0) > 0 ? "estate / service charge" : "",
                  total > 1 || available < total ? "unit counts" : "",
                  videoUrl ? "video URL" : "",
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            ) : null}
            <p className="text-muted-foreground">
              Publishing does not mean Fanecto verified legal ownership. Inspection is a separate flow. Fanecto&apos;s 5% platform fee appears only at rental checkout.
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {step > 0 ? (
          <Button type="button" variant="outline" onClick={() => setStep((s) => s - 1)}>Back</Button>
        ) : null}
        {step < STEPS.length - 1 ? (
          <Button type="button" disabled={step === 4 && !canContinueFromPhotos} onClick={handleContinue}>
            Continue
          </Button>
        ) : (
          <Button
            type="button"
            disabled={uploading}
            onClick={async () => {
              if (uploading) {
                toast.error("Wait for the photo uploads to finish.");
                return;
              }
              if (images.length < 4) {
                toast.error("At least 4 photos are required.");
                return;
              }
              // A listing can never publish without a confirmed public pin.
              const locationMessage = locationValidationMessage({
                addressText,
                pinReady,
                confirmed: pinConfirmed,
              });
              if (locationMessage) {
                setStep(1);
                setLocationError(locationMessage);
                toast.error(locationMessage);
                return;
              }
              const res = await publishListing(payload as Omit<Property, "id" | "createdAt" | "savedCount" | "status" | "inspected">);
              if (!res.ok) toast.error(res.error);
              else {
                if (res.imageErrors?.length) {
                  toast.error(`Listing published, but ${res.imageErrors.length} photo(s) failed to attach: ${res.imageErrors[0]}`);
                } else {
                  toast.success(`Listing published to the marketplace${res.attachedImages ? ` with ${res.attachedImages} photo(s)` : ""}.`);
                }
                if (res.unsupported?.length) {
                  toast.message(`Not saved (the backend has no field for): ${res.unsupported.join(", ")}.`);
                }
                void navigate({ to: mode === "agent" ? "/agent/properties" : "/landlord/properties" });
              }
            }}
          >
            Publish
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={() => { saveListingDraft(payload); toast.message("Draft saved on this device."); }}>
          Save draft
        </Button>
      </div>
    </div>
  );
}
