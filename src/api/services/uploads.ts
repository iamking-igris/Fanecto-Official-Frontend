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
 *      and property videos
 *   4. link the object_key where the product needs it (e.g.
 *      POST /properties/{id}/images), or store the public URL (property
 *      videos persist `public_url` as `video_url`). Private files are read
 *      back via GET /files/{key}
 *
 * The backend stores files locally until R2 credentials are configured (the
 * presign response says so in `note`); this module never pretends otherwise.
 */

import { apiBaseUrl } from "../config.ts";
import { api, upload } from "../client.ts";

export type UploadPurpose =
  | "property_image"
  | "property_video"
  | "avatar"
  | "inspection_photo"
  | "inspection_video"
  | "chat_attachment"
  | "id_document"
  | "roommate_photo";

/** Public walkthrough videos. 100 MiB, matching the backend cap. */
export const PROPERTY_VIDEO_MAX_BYTES = 100 * 1024 * 1024;

/** File-picker filter. MIME types plus extensions for mobile browsers that omit `file.type`. */
export const PROPERTY_VIDEO_ACCEPT = "video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov";

const PROPERTY_VIDEO_MIME_BY_EXT: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

const PROPERTY_VIDEO_MIMES = new Set(Object.values(PROPERTY_VIDEO_MIME_BY_EXT));

/** A 100 MB body on a phone connection needs longer than the JSON request deadline. */
const PROPERTY_VIDEO_PUT_TIMEOUT_MS = 10 * 60 * 1000;

export interface VideoFileLike {
  name: string;
  type: string;
  size: number;
}

/** Thrown before presign when a walkthrough file cannot be uploaded. */
export class PropertyVideoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PropertyVideoError";
  }
}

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
  /** Short-lived authenticated read link for private inspection media. */
  access_url?: string | null;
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

function videoExtension(name: string): string {
  const base = name.trim().split(/[/\\]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  if (dot < 0 || dot === base.length - 1) return "";
  return base.slice(dot + 1).toLowerCase();
}

function normalizedMime(type: string): string {
  return type.split(";")[0]?.trim().toLowerCase() ?? "";
}

/**
 * MIME to send with presign. Trusts an allowed `file.type`, and when the
 * browser leaves it blank (or reports a generic octet-stream) infers it from
 * `.mp4` / `.webm` / `.mov`.
 */
export function resolvePropertyVideoContentType(file: Pick<VideoFileLike, "name" | "type">): string | null {
  const type = normalizedMime(file.type || "");
  if (PROPERTY_VIDEO_MIMES.has(type)) return type;
  if (type === "" || type === "application/octet-stream") {
    return PROPERTY_VIDEO_MIME_BY_EXT[videoExtension(file.name)] ?? null;
  }
  return null;
}

/**
 * Client-side gate for `property_video`. Runs before presign so a rejected
 * file never reserves a slot. Returns the content type to declare.
 */
export function assertPropertyVideo(file: VideoFileLike): string {
  const label = file.name.trim() || "That video";
  if (!Number.isFinite(file.size) || file.size <= 0) {
    throw new PropertyVideoError(`${label} is empty. Choose an MP4, WebM, or MOV up to 100 MB.`);
  }
  if (file.size > PROPERTY_VIDEO_MAX_BYTES) {
    throw new PropertyVideoError(
      `${label} is larger than 100 MB. Compress it or choose a shorter MP4, WebM, or MOV.`,
    );
  }
  const contentType = resolvePropertyVideoContentType(file);
  if (!contentType) {
    throw new PropertyVideoError(
      `${label} isn’t an MP4, WebM, or MOV video. Those are the formats Fanecto can play, up to 100 MB.`,
    );
  }
  return contentType;
}

/** Purposes whose bytes are world-readable once the upload completes. */
export function isPublicUploadPurpose(purpose: UploadPurpose): boolean {
  return (
    purpose === "property_image" ||
    purpose === "avatar" ||
    purpose === "property_video" ||
    purpose === "roommate_photo"
  );
}

/** Property images and walkthrough videos must be confirmed before their URL is stored. */
export function uploadNeedsComplete(purpose: UploadPurpose): boolean {
  return purpose === "property_image" || purpose === "property_video" || purpose === "chat_attachment" || purpose === "inspection_photo" || purpose === "inspection_video";
}

/**
 * Public URL after presign (+ complete, when that call ran).
 * Completed `public_url` / `url` wins. Otherwise the slot URL, then
 * `GET /api/v1/files/{key}` for public purposes.
 */
export function resolveUploadedPublicUrl(
  purpose: UploadPurpose,
  slot: Pick<PresignSlotDto, "object_key" | "public_url">,
  completed?: Pick<CompletedUpload, "public_url" | "url"> | null,
): string | null {
  const fallback =
    slot.public_url ??
    (isPublicUploadPurpose(purpose) ? `${apiBaseUrl()}/api/v1/files/${slot.object_key}` : null);
  if (!completed) return fallback;
  return completed.public_url ?? completed.url ?? fallback;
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
 * Full pipeline: presign → PUT bytes → (property images and videos) complete → result.
 * The bearer token is attached only for the local backend endpoint.
 * Property images call POST /uploads/complete before the caller attaches the key.
 * Property videos do the same, then the caller stores `public_url` as `video_url`.
 * Video files are validated (type + 100 MB) before a slot is reserved.
 */
export async function uploadFile(
  file: File,
  purpose: UploadPurpose,
  opts: { maxBytes?: number } = {},
): Promise<UploadedFile> {
  const inspection = purpose === "inspection_photo" || purpose === "inspection_video";
  const video = purpose === "property_video" || purpose === "inspection_video";
  const contentType = video ? assertPropertyVideo(file) : normalizedMime(file.type || "") || "application/octet-stream";
  const slot = await presignUpload({
    purpose,
    content_type: contentType,
    max_bytes: video ? (opts.maxBytes ?? PROPERTY_VIDEO_MAX_BYTES) : (opts.maxBytes ?? Math.max(file.size, 1)),
  });

  await upload({
    url: slot.upload_url,
    method: "PUT",
    bytes: file,
    headers: putHeadersForSlot(slot.provider, slot.headers, contentType),
    auth: slot.provider === "local",
    timeoutMs: video || inspection || purpose === "chat_attachment" ? PROPERTY_VIDEO_PUT_TIMEOUT_MS : undefined,
  });

  const completed = uploadNeedsComplete(purpose)
    ? await completeUpload({ key: slot.object_key, purpose })
    : null;
  const publicUrl = resolveUploadedPublicUrl(purpose, slot, completed);

  if (inspection && !publicUrl) {
    throw new Error("Media uploaded, but the private preview link is missing. Try again.");
  }
  if (video && !inspection && !publicUrl) {
    throw new PropertyVideoError("The video uploaded, but Fanecto didn’t return a playable link. Try again.");
  }

  return {
    object_key: slot.object_key,
    public_url: inspection ? null : publicUrl,
    access_url: inspection ? publicUrl : undefined,
    provider: slot.provider,
  };
}


export function getUploadReadUrl(key: string): Promise<{ url: string }> {
  return api.get<{ url: string }>(`/api/v1/uploads/url?key=${encodeURIComponent(key)}`);
}
