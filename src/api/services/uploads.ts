/**
 * Uploads service — presigned file upload pipeline.
 *
 * Contract: `src/api/contracts.ts` (uploads.propertyImage / profileImage /
 * identityDocument / inspectionPhoto are `agreed` — one shared pipeline):
 *
 *   1. POST /api/v1/uploads/presign  → slot {object_key, upload_url, headers}
 *   2. PUT  bytes to upload_url      → local backend (authenticated) or R2
 *      (an R2 PUT sends only Content-Type — that header is part of the signature)
 *   3. POST /api/v1/uploads/complete { key, purpose } for property images
 *   4. link the object_key where the product needs it (e.g.
 *      POST /properties/{id}/images), or read it back via GET /files/{key}
 *
 * The backend stores files locally until R2 credentials are configured (the
 * presign response says so in `note`); this module never pretends otherwise.
 */

import { apiBaseUrl } from "../config.ts";
import { api, upload } from "../client.ts";

export type UploadPurpose =
  | "property_image"
  | "avatar"
  | "inspection_photo"
  | "chat_attachment"
  | "id_document";

export interface PresignSlotDto {
  provider: string;
  object_key: string;
  upload_url: string;
  public_url: string | null;
  expires_in_seconds: number;
  headers: Record<string, string>;
  note?: string;
}

export interface PresignInput {
  purpose: UploadPurpose;
  content_type?: string;
  max_bytes?: number;
}

export interface UploadedFile {
  object_key: string;
  /** Publicly readable URL (property images / avatars); null for private files. */
  public_url: string | null;
  provider: string;
}

/** POST /api/v1/uploads/complete — confirm the PUT landed before the key is attached. */
export interface CompletedUpload {
  provider: string;
  key: string;
  object_key: string;
  purpose: string;
  public: boolean;
  url: string | null;
  public_url: string | null;
  content_type?: string;
  size_bytes?: number;
}

/** POST /api/v1/uploads/complete — the object must exist and match `purpose`. */
export function completeUpload(input: { key: string; purpose: UploadPurpose }): Promise<CompletedUpload> {
  return api.post<CompletedUpload>("/api/v1/uploads/complete", {
    key: input.key,
    purpose: input.purpose,
  });
}

/** POST /api/v1/uploads/presign — reserve an upload slot (auth). */
export function presignUpload(input: PresignInput): Promise<PresignSlotDto> {
  return api.post<PresignSlotDto>("/api/v1/uploads/presign", {
    purpose: input.purpose,
    content_type: input.content_type ?? "image/jpeg",
    max_bytes: input.max_bytes ?? 5_000_000,
  });
}

/**
 * Headers for the presigned PUT.
 * R2 signs Content-Type only. Extra headers (checksums, X-Max-Bytes, Authorization)
 * make R2 reject the upload, so an R2 PUT sends Content-Type and nothing else.
 * Local storage still gets the slot headers plus the bearer token.
 */
export function putHeadersForSlot(
  provider: string,
  slotHeaders: Record<string, string> | undefined,
  contentType: string,
): Record<string, string> {
  if (provider === "r2") {
    const signed =
      slotHeaders?.["Content-Type"] ?? slotHeaders?.["content-type"] ?? contentType;
    return { "Content-Type": signed };
  }
  if (slotHeaders && Object.keys(slotHeaders).length > 0) return { ...slotHeaders };
  return { "Content-Type": contentType };
}

/**
 * Full pipeline: presign → PUT bytes → (property images) complete → result.
 * The bearer token is attached only for the local backend endpoint.
 * Property images call POST /uploads/complete before the caller attaches the key.
 */
export async function uploadFile(
  file: File,
  purpose: UploadPurpose,
  opts: { maxBytes?: number } = {},
): Promise<UploadedFile> {
  const contentType = file.type || "application/octet-stream";
  const slot = await presignUpload({
    purpose,
    content_type: contentType,
    max_bytes: opts.maxBytes ?? Math.max(file.size, 1),
  });

  await upload({
    url: slot.upload_url,
    method: "PUT",
    bytes: file,
    headers: putHeadersForSlot(slot.provider, slot.headers, contentType),
    auth: slot.provider === "local",
  });

  let publicUrl =
    slot.public_url ?? (purpose === "property_image" || purpose === "avatar"
      ? `${apiBaseUrl()}/api/v1/files/${slot.object_key}`
      : null);

  if (purpose === "property_image") {
    const completed = await completeUpload({ key: slot.object_key, purpose: "property_image" });
    publicUrl = completed.public_url ?? completed.url ?? publicUrl;
  }

  return {
    object_key: slot.object_key,
    public_url: publicUrl,
    provider: slot.provider,
  };
}
