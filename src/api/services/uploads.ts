/**
 * Uploads service — presigned file upload pipeline.
 *
 * Contract: `src/api/contracts.ts` (uploads.propertyImage / profileImage /
 * identityDocument / inspectionPhoto are `agreed` — one shared pipeline):
 *
 *   1. POST /api/v1/uploads/presign  → slot {object_key, upload_url, headers}
 *   2. PUT  bytes to upload_url      → local backend (authenticated) or R2
 *   3. link the object_key where the product needs it (e.g.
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

/** POST /api/v1/uploads/presign — reserve an upload slot (auth). */
export function presignUpload(input: PresignInput): Promise<PresignSlotDto> {
  return api.post<PresignSlotDto>("/api/v1/uploads/presign", {
    purpose: input.purpose,
    content_type: input.content_type ?? "image/jpeg",
    max_bytes: input.max_bytes ?? 5_000_000,
  });
}

/**
 * Full pipeline: presign → PUT bytes → result.
 * The bearer token is attached only for the local backend endpoint; an
 * external presigned URL gets exactly the headers the backend signed.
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
    headers: slot.headers,
    auth: slot.provider === "local",
  });

  return {
    object_key: slot.object_key,
    public_url:
      slot.public_url ?? (purpose === "property_image" || purpose === "avatar"
        ? `${apiBaseUrl()}/api/v1/files/${slot.object_key}`
        : null),
    provider: slot.provider,
  };
}
