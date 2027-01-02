import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { isApiError } from "@/api/errors";
import {
  attachPropertyImage,
  detachPropertyImage,
  getProperty,
  reorderPropertyImages,
  setPropertyCover,
  toProperty,
  updateProperty,
  type PropertyUpdateInput,
} from "@/api/services/properties";
import { ListingActions } from "@/components/fanecto/listing-actions";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { ReportDisputeButton } from "@/components/fanecto/report-dispute";
import { ProposeAgreementButton } from "@/components/fanecto/propose-agreement-dialog";
import { canEditListing, canProposeOnListing } from "@/lib/fanecto/property-management";
import { VideoUpload } from "@/components/fanecto/video-upload";
import { LocationPicker } from "@/components/fanecto/location-picker";
import { PageHeader } from "@/components/fanecto/page-header";
import { ErrorState } from "@/components/fanecto/empty-state";
import { PropertyPill } from "@/components/fanecto/status-pill";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { propertyAmenityOptions, PROPERTY_TYPES } from "@/lib/fanecto/constants";
import { formatDate, formatNaira, formatPlace, rentPeriodLabel } from "@/lib/fanecto/format";
import { hasValidCoordinates, type PinUpdate } from "@/lib/fanecto/location";
import { rememberProperty, useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { Property, PropertyPhoto, PropertyType } from "@/lib/fanecto/types";

const FURNISHED_OPTIONS = [
  { value: "unfurnished", label: "Unfurnished" },
  { value: "semi-furnished", label: "Semi-furnished" },
  { value: "furnished", label: "Furnished" },
] as const;

const FREQUENCIES = [
  { value: "annually", label: "Yearly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "monthly", label: "Monthly" },
] as const;

interface Draft {
  title: string;
  description: string;
  type: string;
  state: string;
  city: string;
  area: string;
  addressHint: string;
  formattedAddress?: string;
  googlePlaceId?: string;
  latitude?: number;
  longitude?: number;
  pinConfirmed: boolean;
  annualRent: string;
  rentFrequency: string;
  bedrooms: string;
  bathrooms: string;
  toilets: string;
  totalUnits: string;
  availableUnits: string;
  serviceCharge: string;
  availableFrom: string;
  furnished: Property["furnished"];
  videoUrl: string;
  amenities: string[];
}

function draftFrom(property: Property): Draft {
  return {
    title: property.title,
    description: property.description,
    type: property.type,
    state: property.state,
    city: property.city,
    area: property.area,
    addressHint: property.addressHint,
    formattedAddress: property.formattedAddress,
    googlePlaceId: property.googlePlaceId,
    latitude: property.latitude,
    longitude: property.longitude,
    pinConfirmed: hasValidCoordinates(property.latitude, property.longitude),
    annualRent: property.annualRent ? String(property.annualRent) : "",
    rentFrequency: property.rentFrequency || "annually",
    bedrooms: String(property.bedrooms ?? 0),
    bathrooms: String(property.bathrooms ?? 0),
    toilets: String(property.toilets ?? 0),
    totalUnits: String(property.totalUnits ?? 1),
    availableUnits: String(property.availableUnits ?? property.totalUnits ?? 1),
    serviceCharge: property.serviceCharge != null ? String(property.serviceCharge) : "",
    availableFrom: property.availableFrom ? property.availableFrom.slice(0, 10) : "",
    furnished: property.furnished || "unfurnished",
    videoUrl: property.videoUrl ?? "",
    amenities: [...property.amenities],
  };
}

/** Non-negative integer, or null when the field is blank or not a whole number. */
function wholeNumber(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  return Number.isSafeInteger(n) ? n : null;
}

function messageOf(err: unknown, fallback: string) {
  if (isApiError(err)) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

function sortedPhotos(property: Property): PropertyPhoto[] {
  return [...(property.photos ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function ListingEditor({ propertyId }: { propertyId: string }) {
  const navigate = useNavigate();
  const user = useCurrentFanectoUser();
  const uploadPropertyImage = useFanecto((s) => s.uploadPropertyImage);
  const users = useFanecto((s) => s.users);

  const [property, setProperty] = useState<Property | null>(null);
  const [form, setForm] = useState<Draft | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [videoBusy, setVideoBusy] = useState(false);
  const [imageBusy, setImageBusy] = useState<string | null>(null);
  const [deletePhotoId, setDeletePhotoId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setPhase("loading");
    setLoadError(null);
    getProperty(propertyId)
      .then((dto) => {
        if (cancelled) return;
        const row = toProperty(dto);
        const userId = user?.id;
        if (userId && !canEditListing(row, userId)) {
          setPhase("missing");
          return;
        }
        rememberProperty(row);
        setProperty(row);
        setForm(draftFrom(row));
        setPhase("ready");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (isApiError(err) && err.kind === "not_found") {
          setPhase("missing");
          return;
        }
        setLoadError(messageOf(err, "Could not load this listing."));
        setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [propertyId, user?.id]);

  async function refresh(rowId: string) {
    const row = toProperty(await getProperty(rowId));
    rememberProperty(row);
    setProperty(row);
    return row;
  }

  async function save() {
    if (!property || !form) return;
    if (videoBusy) {
      toast.error("Wait for the video upload to finish.");
      return;
    }
    const title = form.title.trim();
    if (title.length < 3) {
      toast.error("Title needs at least 3 characters.");
      return;
    }
    if (!form.type || !form.state.trim() || !form.area.trim()) {
      toast.error("Type, state, and area are required.");
      return;
    }
    const rent = Math.round(Number(form.annualRent));
    if (!Number.isFinite(rent) || rent <= 0) {
      toast.error("Enter a rent amount greater than zero.");
      return;
    }
    const totalUnits = wholeNumber(form.totalUnits);
    const availableUnits = wholeNumber(form.availableUnits);
    if (totalUnits === null || totalUnits < 1) {
      toast.error("Total rooms / units must be at least 1.");
      return;
    }
    if (availableUnits === null || availableUnits < 0 || availableUnits > totalUnits) {
      toast.error("Available rooms / units must be between 0 and the total.");
      return;
    }
    const toilets = wholeNumber(form.toilets);
    if (toilets === null) {
      toast.error("Toilets must be a whole number, 0 or more.");
      return;
    }
    const serviceRaw = form.serviceCharge.trim();
    const serviceCharge = serviceRaw === "" ? null : wholeNumber(serviceRaw);
    if (serviceRaw !== "" && serviceCharge === null) {
      toast.error("Service charge must be a whole number of naira, or left blank.");
      return;
    }
    const availableFrom = form.availableFrom.trim();
    if (availableFrom && !/^\d{4}-\d{2}-\d{2}$/.test(availableFrom)) {
      toast.error("Available from needs a valid date.");
      return;
    }
    const videoUrl = form.videoUrl.trim();
    if (videoUrl && !/^(https?:\/\/|\/)/i.test(videoUrl)) {
      toast.error("That video link isn’t usable. Upload an MP4, WebM, or MOV instead.");
      return;
    }
    const pinReady = hasValidCoordinates(form.latitude, form.longitude);
    if (pinReady && !form.pinConfirmed) {
      setLocationError("Confirm the map pin before saving.");
      toast.error("Confirm the map pin before saving.");
      return;
    }

    const patch: PropertyUpdateInput = {
      title,
      description: form.description.trim(),
      property_type: form.type,
      state: form.state.trim(),
      city: form.city.trim() || null,
      area: form.area.trim(),
      address_line: form.addressHint.trim() || null,
      formatted_address: form.formattedAddress ?? null,
      google_place_id: form.googlePlaceId ?? null,
      rent_amount: rent,
      rent_frequency: form.rentFrequency || "annually",
      bedrooms: Math.max(0, Math.round(Number(form.bedrooms) || 0)),
      bathrooms: Math.max(0, Math.round(Number(form.bathrooms) || 0)),
      toilets,
      total_units: totalUnits,
      available_units: availableUnits,
      service_charge: serviceCharge,
      available_from: availableFrom || null,
      furnished: form.furnished,
      video_url: videoUrl || null,
      amenities: form.amenities,
    };
    if (pinReady && form.latitude !== undefined && form.longitude !== undefined) {
      patch.latitude = form.latitude;
      patch.longitude = form.longitude;
    }

    setSaving(true);
    try {
      const row = toProperty(await updateProperty(property.id, patch));
      rememberProperty(row);
      setProperty(row);
      setForm(draftFrom(row));
      toast.success("Changes saved.");
    } catch (err) {
      toast.error(messageOf(err, "Could not save this listing."));
    } finally {
      setSaving(false);
    }
  }

  async function addFiles(files: File[]) {
    if (!property || files.length === 0) return;
    setImageBusy("upload");
    const failures: string[] = [];
    let index = sortedPhotos(property).length;
    for (const file of files) {
      const uploaded = await uploadPropertyImage(file);
      if (!uploaded.ok || !uploaded.key) {
        failures.push(`${file.name}: ${uploaded.error ?? "upload failed"}`);
        continue;
      }
      try {
        await attachPropertyImage(property.id, {
          object_key: uploaded.key,
          is_cover: index === 0,
          sort_order: index,
        });
        index += 1;
      } catch (err) {
        failures.push(`${file.name}: ${messageOf(err, "could not attach")}`);
      }
    }
    try {
      await refresh(property.id);
    } catch (err) {
      toast.error(messageOf(err, "Photos uploaded, but the listing could not be refreshed."));
    }
    setImageBusy(null);
    const added = index - sortedPhotos(property).length;
    if (failures.length) toast.error(failures.join(" "));
    else if (added > 0) toast.success(added === 1 ? "Photo added." : "Photos added.");
  }

  async function movePhoto(index: number, delta: number) {
    if (!property) return;
    const photos = sortedPhotos(property);
    const next = index + delta;
    if (next < 0 || next >= photos.length) return;
    const order = photos.map((photo) => photo.id);
    const [moved] = order.splice(index, 1);
    order.splice(next, 0, moved);
    setImageBusy("order");
    try {
      await reorderPropertyImages(property.id, order);
      await refresh(property.id);
    } catch (err) {
      toast.error(messageOf(err, "Could not reorder the photos."));
    } finally {
      setImageBusy(null);
    }
  }

  async function makeCover(imageId: string) {
    if (!property) return;
    setImageBusy(imageId);
    try {
      await setPropertyCover(property.id, imageId);
      await refresh(property.id);
      toast.success("Cover photo updated.");
    } catch (err) {
      toast.error(messageOf(err, "Could not set the cover photo."));
    } finally {
      setImageBusy(null);
    }
  }

  async function removePhoto(imageId: string) {
    if (!property) return;
    setImageBusy(imageId);
    try {
      await detachPropertyImage(property.id, imageId);
      await refresh(property.id);
      setDeletePhotoId(null);
      toast.success("Photo removed.");
    } catch (err) {
      toast.error(messageOf(err, "Could not remove that photo."));
    } finally {
      setImageBusy(null);
    }
  }

  if (phase === "loading") {
    return <p className="text-sm text-muted-foreground">Loading listing…</p>;
  }
  if (phase === "missing") {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-3xl">Listing not available</h1>
        <p className="text-sm text-muted-foreground">
          This listing is missing, deleted, or it isn’t one you manage.
        </p>
        <Button asChild variant="outline" className="h-11">
          <Link to={user?.role === "agent" ? "/agent/properties" : "/landlord/properties"}>Back to listings</Link>
        </Button>
      </div>
    );
  }
  if (phase === "error" || !property || !form) {
    return (
      <ErrorState
        title="Couldn’t load this listing"
        body={loadError ?? "Try again."}
        onRetry={() => {
          setPhase("loading");
          setProperty(null);
          void getProperty(propertyId)
            .then((dto) => {
              const row = toProperty(dto);
              rememberProperty(row);
              setProperty(row);
              setForm(draftFrom(row));
              setPhase("ready");
            })
            .catch((err: unknown) => {
              setLoadError(messageOf(err, "Could not load this listing."));
              setPhase("error");
            });
        }}
      />
    );
  }

  const photos = sortedPhotos(property);
  const totalUnitsPreview = wholeNumber(form.totalUnits);
  const availableUnitsPreview = wholeNumber(form.availableUnits);
  const occupied =
    totalUnitsPreview !== null &&
    availableUnitsPreview !== null &&
    totalUnitsPreview >= 1 &&
    availableUnitsPreview >= 0 &&
    availableUnitsPreview <= totalUnitsPreview
      ? totalUnitsPreview - availableUnitsPreview
      : null;
  const unitsValid = occupied !== null;
  const savedVideo = (property.videoUrl ?? "").trim();
  const pendingVideo = form.videoUrl.trim();
  const videoNote = videoBusy
    ? null
    : pendingVideo === savedVideo
      ? null
      : pendingVideo
        ? "New video ready. Save changes to put it on the listing."
        : "This video will be removed when you save changes.";
  const typeOptions = PROPERTY_TYPES.some((item) => item.value === form.type)
    ? PROPERTY_TYPES
    : [...PROPERTY_TYPES, { value: form.type as PropertyType, label: form.type }];
  const frequencyOptions = FREQUENCIES.some((item) => item.value === form.rentFrequency)
    ? [...FREQUENCIES]
    : [...FREQUENCIES, { value: form.rentFrequency, label: form.rentFrequency }];
  const renter = property.rentedByUserId
    ? users.find((person) => person.id === property.rentedByUserId)?.displayName
    : undefined;

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Listing"
        title={property.title}
        description={`${formatPlace(property.area, property.city) ? `${formatPlace(property.area, property.city)} · ` : ""}${formatNaira(property.annualRent)} ${rentPeriodLabel(property.rentFrequency)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <PropertyPill status={property.status} />
            <Button asChild variant="outline" className="h-11">
              <Link to="/properties/$id" params={{ id: property.id }}>
                Preview
              </Link>
            </Button>
            <ReportDisputeButton
              context={{
                type: "report",
                category: "property",
                propertyId: property.id,
                subject: `Listing issue · ${property.title}`,
              }}
            />
          </div>
        }
      />

      {property.status === "rented" ? (
        <div className="rounded-2xl border border-border bg-secondary/60 px-4 py-3 text-sm">
          <p className="font-medium">Rented{property.rentedAt ? ` · ${formatDate(property.rentedAt)}` : ""}</p>
          <p className="mt-1 text-muted-foreground">
            {renter ? `${renter} paid the rent. ` : "A student’s rent payment was captured. "}
            This home is hidden from students until you relist it.
          </p>
        </div>
      ) : null}

      <ListingActions
        property={property}
        showEdit={false}
        onUpdated={(row) => {
          setProperty(row);
          setForm((current) => (current ? { ...draftFrom(row), ...current, pinConfirmed: current.pinConfirmed } : draftFrom(row)));
        }}
        onDeleted={() => void navigate({ to: user?.role === "agent" ? "/agent/properties" : "/landlord/properties" })}
      />

      {user?.role === "landlord" && property && canProposeOnListing(property, user.id) ? (
        <ProposeAgreementButton propertyId={property.id} label="Assign Agent" />
      ) : null}

      <form
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="listing-title">Title</Label>
            <Input
              id="listing-title"
              className="mt-1.5"
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
            />
          </div>
          <div>
            <Label>Type</Label>
            <Select value={form.type} onValueChange={(value) => setForm({ ...form, type: value })}>
              <SelectTrigger className="mt-1.5 h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="listing-rent">Rent (₦)</Label>
            <Input
              id="listing-rent"
              className="mt-1.5"
              inputMode="numeric"
              value={form.annualRent}
              onChange={(event) => setForm({ ...form, annualRent: event.target.value })}
            />
          </div>
          <div>
            <Label>How often</Label>
            <Select value={form.rentFrequency} onValueChange={(value) => setForm({ ...form, rentFrequency: value })}>
              <SelectTrigger className="mt-1.5 h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {frequencyOptions.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:col-span-2">
            <div>
              <Label htmlFor="listing-beds">Bedrooms</Label>
              <Input
                id="listing-beds"
                className="mt-1.5"
                inputMode="numeric"
                value={form.bedrooms}
                onChange={(event) => setForm({ ...form, bedrooms: event.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="listing-baths">Bathrooms</Label>
              <Input
                id="listing-baths"
                className="mt-1.5"
                inputMode="numeric"
                value={form.bathrooms}
                onChange={(event) => setForm({ ...form, bathrooms: event.target.value })}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="listing-toilets">Toilets</Label>
            <Input
              id="listing-toilets"
              className="mt-1.5"
              inputMode="numeric"
              value={form.toilets}
              onChange={(event) => setForm({ ...form, toilets: event.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="listing-furnished">Furnished</Label>
            <Select
              value={form.furnished}
              onValueChange={(value) =>
                setForm({ ...form, furnished: value as Property["furnished"] })
              }
            >
              <SelectTrigger id="listing-furnished" className="mt-1.5 h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FURNISHED_OPTIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="listing-total-units">Total rooms / units</Label>
            <Input
              id="listing-total-units"
              className="mt-1.5"
              inputMode="numeric"
              value={form.totalUnits}
              onChange={(event) => {
                const next = event.target.value;
                const nextTotal = wholeNumber(next);
                const currentAvailable = wholeNumber(form.availableUnits);
                setForm({
                  ...form,
                  totalUnits: next,
                  availableUnits:
                    nextTotal !== null &&
                    nextTotal >= 1 &&
                    currentAvailable !== null &&
                    currentAvailable > nextTotal
                      ? String(nextTotal)
                      : form.availableUnits,
                });
              }}
            />
          </div>
          <div>
            <Label htmlFor="listing-available-units">Available rooms / units</Label>
            <Input
              id="listing-available-units"
              className="mt-1.5"
              inputMode="numeric"
              value={form.availableUnits}
              onChange={(event) => setForm({ ...form, availableUnits: event.target.value })}
              onBlur={() => {
                const total = wholeNumber(form.totalUnits);
                const available = wholeNumber(form.availableUnits);
                if (total === null || total < 1 || available === null) return;
                const clamped = Math.min(total, Math.max(0, available));
                if (clamped !== available) setForm({ ...form, availableUnits: String(clamped) });
              }}
            />
          </div>
          <p className={`text-sm sm:col-span-2 ${unitsValid ? "text-muted-foreground" : "text-destructive"}`}>
            {unitsValid ? (
              <>
                Occupied rooms / units (calculated):{" "}
                <span className="font-medium text-foreground">{occupied}</span>. You can update availability
                later; rooms may be rented outside Fanecto.
              </>
            ) : (
              "Total rooms / units must be at least 1, and available rooms / units must be between 0 and that total."
            )}
          </p>
          <div>
            <Label htmlFor="listing-service-charge">Service charge (₦)</Label>
            <Input
              id="listing-service-charge"
              className="mt-1.5"
              inputMode="numeric"
              value={form.serviceCharge}
              onChange={(event) => setForm({ ...form, serviceCharge: event.target.value })}
              placeholder="Optional"
            />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Estate or service charge only. This is not a Fanecto fee.
            </p>
          </div>
          <div>
            <Label htmlFor="listing-available-from">Available from</Label>
            <Input
              id="listing-available-from"
              className="mt-1.5"
              type="date"
              value={form.availableFrom}
              onChange={(event) => setForm({ ...form, availableFrom: event.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <VideoUpload
              id="listing-video"
              value={form.videoUrl}
              disabled={saving || imageBusy !== null}
              onBusyChange={setVideoBusy}
              onChange={(url) => setForm((current) => (current ? { ...current, videoUrl: url } : current))}
            />
            {videoNote ? <p className="mt-2 text-xs text-muted-foreground">{videoNote}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="listing-description">Description</Label>
            <Textarea
              id="listing-description"
              className="mt-1.5"
              rows={5}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-2xl">Location</h2>
          <LocationPicker
            address={form.addressHint}
            onAddressChange={(value) => {
              setForm((current) => current ? { ...current, addressHint: value, pinConfirmed: false } : current);
              setLocationError(null);
            }}
            latitude={form.latitude}
            longitude={form.longitude}
            confirmed={form.pinConfirmed}
            onPinChange={(coords: PinUpdate) => {
              setForm((current) => current ? {
                ...current,
                latitude: coords.latitude,
                longitude: coords.longitude,
                formattedAddress:
                  coords.formattedAddress === null ? undefined : coords.formattedAddress || current.formattedAddress,
                googlePlaceId: coords.googlePlaceId === null ? undefined : coords.googlePlaceId || current.googlePlaceId,
                pinConfirmed: false,
              } : current);
              setLocationError(null);
            }}
            onConfirm={() => {
              setForm((current) => current ? { ...current, pinConfirmed: true } : current);
              setLocationError(null);
            }}
            error={locationError}
            onLocationFieldsChange={(fields) => {
              setForm((current) => current ? {
                ...current,
                ...(fields.city ? { city: fields.city } : {}),
                ...(fields.area ? { area: fields.area } : {}),
                pinConfirmed: false,
              } : current);
            }}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label htmlFor="listing-state">State</Label>
              <Input
                id="listing-state"
                className="mt-1.5"
                value={form.state}
                onChange={(event) => setForm({ ...form, state: event.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="listing-city">City</Label>
              <Input
                id="listing-city"
                className="mt-1.5"
                value={form.city}
                onChange={(event) => setForm({ ...form, city: event.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="listing-area">Area</Label>
              <Input
                id="listing-area"
                className="mt-1.5"
                value={form.area}
                onChange={(event) => setForm({ ...form, area: event.target.value })}
              />
            </div>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-medium">Amenities</legend>
          <div className="mt-2 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
            {propertyAmenityOptions(form.amenities).map((amenity) => (
              <label key={amenity} className="flex min-h-11 items-center gap-2 text-sm">
                <Checkbox
                  checked={form.amenities.includes(amenity)}
                  onCheckedChange={(checked) =>
                    setForm({
                      ...form,
                      amenities: checked
                        ? [...form.amenities, amenity]
                        : form.amenities.filter((item) => item !== amenity),
                    })
                  }
                />
                {amenity}
              </label>
            ))}
          </div>
        </fieldset>

        <Button type="submit" className="h-11" disabled={saving || imageBusy !== null || videoBusy}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </form>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">Photos</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Add more, set the cover, or change the order. The cover is what students see first.
            </p>
          </div>
          <Label className="inline-flex h-11 cursor-pointer items-center rounded-md border border-border bg-card px-4 text-sm font-medium shadow-[var(--shadow-border)]">
            {imageBusy === "upload" ? "Uploading…" : "Add photos"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              disabled={imageBusy !== null || videoBusy}
              onChange={(event) => {
                const files = event.target.files ? Array.from(event.target.files) : [];
                event.target.value = "";
                void addFiles(files);
              }}
            />
          </Label>
        </div>
        {photos.length === 0 ? (
          <p className="text-sm text-muted-foreground">No photos yet.</p>
        ) : (
          <ul className="space-y-3">
            {photos.map((photo, index) => (
              <li key={photo.id} className="flex gap-3 rounded-2xl bg-card p-3 shadow-[var(--shadow-border)]">
                {photo.url ? (
                  <ListingPhoto
                    photo={photo}
                    alt=""
                    size="thumb"
                    sizes="80px"
                    width={80}
                    height={80}
                    className="size-20 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex size-20 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs text-muted-foreground">
                    No preview
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <p className="text-sm font-medium">{photo.isCover ? "Cover" : `Photo ${index + 1}`}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-11"
                      aria-label="Move photo earlier"
                      disabled={index === 0 || imageBusy !== null}
                      onClick={() => void movePhoto(index, -1)}
                    >
                      <ChevronUp />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="size-11"
                      aria-label="Move photo later"
                      disabled={index === photos.length - 1 || imageBusy !== null}
                      onClick={() => void movePhoto(index, 1)}
                    >
                      <ChevronDown />
                    </Button>
                    {photo.isCover ? null : (
                      <Button
                        type="button"
                        variant="outline"
                        className="h-11"
                        disabled={imageBusy !== null}
                        onClick={() => void makeCover(photo.id)}
                      >
                        <Star />
                        Set cover
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="destructiveQuiet"
                      className="h-11"
                      disabled={imageBusy !== null}
                      onClick={() => setDeletePhotoId(photo.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={Boolean(deletePhotoId)} onOpenChange={(open) => !open && imageBusy === null && setDeletePhotoId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove this photo?</DialogTitle>
            <DialogDescription>It’s deleted from the listing and from storage.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="h-11" onClick={() => setDeletePhotoId(null)} disabled={imageBusy !== null}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="h-11"
              disabled={!deletePhotoId || imageBusy !== null}
              onClick={() => deletePhotoId && void removePhoto(deletePhotoId)}
            >
              {imageBusy && deletePhotoId && imageBusy === deletePhotoId ? "Removing…" : "Remove photo"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
