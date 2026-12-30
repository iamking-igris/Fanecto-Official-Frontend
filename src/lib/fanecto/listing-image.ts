/** Listing photo helpers. Resized variants are optional until the backend ships them. */

export type ListingImageSize = "thumb" | "medium" | "full";

export interface ListingImageSource {
  url: string;
  thumbUrl?: string | null;
  mediumUrl?: string | null;
}

function nonempty(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/** Prefer the requested variant; fall back to the original URL when it is missing or null. */
export function listingImageUrl(
  photo: ListingImageSource | string | null | undefined,
  size: ListingImageSize = "thumb",
): string | undefined {
  if (!photo) return undefined;
  if (typeof photo === "string") return nonempty(photo);
  const original = nonempty(photo.url);
  if (size === "thumb") return nonempty(photo.thumbUrl) ?? original;
  if (size === "medium") return nonempty(photo.mediumUrl) ?? original;
  return original;
}

/** `srcset` only when the backend actually sent resized variants. */
export function listingImageSrcSet(photo: ListingImageSource | null | undefined): string | undefined {
  if (!photo) return undefined;
  const parts: string[] = [];
  const thumb = nonempty(photo.thumbUrl);
  const medium = nonempty(photo.mediumUrl);
  const original = nonempty(photo.url);
  if (thumb) parts.push(`${thumb} 480w`);
  if (medium && medium !== thumb) parts.push(`${medium} 1280w`);
  if (original && original !== thumb && original !== medium && (thumb || medium)) {
    parts.push(`${original} 1920w`);
  }
  return parts.length > 1 ? parts.join(", ") : undefined;
}

export function listingCoverPhoto<T extends ListingImageSource & { isCover?: boolean }>(property: {
  images?: string[];
  photos?: T[];
}): T | ListingImageSource | undefined {
  const cover = property.photos?.find((photo) => photo.isCover && nonempty(photo.url));
  if (cover) return cover;
  const firstPhoto = property.photos?.find((photo) => nonempty(photo.url));
  if (firstPhoto) return firstPhoto;
  const first = property.images?.find((src) => nonempty(src));
  return first ? { url: first } : undefined;
}

export function listingGalleryPhotos(property: {
  images?: string[];
  photos?: Array<ListingImageSource & { id?: string; isCover?: boolean; sortOrder?: number }>;
}): Array<ListingImageSource & { id: string; isCover: boolean; sortOrder: number }> {
  if (property.photos?.length) {
    return property.photos
      .filter((photo) => nonempty(photo.url))
      .map((photo, index) => ({
        id: photo.id ?? `${index}`,
        url: photo.url,
        thumbUrl: photo.thumbUrl,
        mediumUrl: photo.mediumUrl,
        isCover: Boolean(photo.isCover),
        sortOrder: photo.sortOrder ?? index,
      }));
  }
  return (property.images ?? [])
    .filter((src) => nonempty(src))
    .map((url, index) => ({
      id: `${index}`,
      url,
      isCover: index === 0,
      sortOrder: index,
    }));
}
