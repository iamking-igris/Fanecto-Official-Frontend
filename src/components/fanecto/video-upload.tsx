import { Film } from "lucide-react";
import { useId, useRef, useState } from "react";
import { isApiError } from "@/api/errors";
import {
  PROPERTY_VIDEO_ACCEPT,
  PROPERTY_VIDEO_MAX_BYTES,
  PropertyVideoError,
  uploadFile,
} from "@/api/services/uploads";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  isDirectVideoUrl,
  isExternalTourLink,
} from "@/lib/fanecto/property-video";
import { cn } from "@/lib/utils";

function uploadErrorMessage(err: unknown): string {
  if (err instanceof PropertyVideoError) return err.message;
  if (isApiError(err)) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return "Couldn’t upload that video. Check your connection and try again.";
}

/**
 * Native player for an uploaded walkthrough. YouTube and Vimeo links stay a
 * plain link — a `<video>` element cannot play those pages.
 */
export function PropertyTourVideo({
  url,
  className,
}: {
  url: string;
  className?: string;
}) {
  const src = url.trim();
  if (!src) return null;
  if (!isDirectVideoUrl(src)) {
    return (
      <a
        href={src}
        target="_blank"
        rel="noreferrer"
        className={cn(
          "inline-block text-sm font-medium text-primary underline-offset-4 hover:underline",
          className,
        )}
      >
        Watch tour video
      </a>
    );
  }
  return (
    <figure className={className}>
      <figcaption className="text-sm font-medium">Walkthrough</figcaption>
      <video
        controls
        playsInline
        preload="metadata"
        src={src}
        className="mt-2 aspect-video w-full rounded-2xl bg-black object-contain"
      >
        <a href={src}>Watch the walkthrough</a>
      </video>
    </figure>
  );
}

/**
 * One walkthrough video per listing. Uploads through the presign pipeline
 * (`purpose: "property_video"`) and reports the public URL. Clearing the
 * value is how the editor sends `video_url: null`.
 */
export function VideoUpload({
  value,
  onChange,
  disabled = false,
  onBusyChange,
  id,
}: {
  value: string;
  onChange: (url: string) => void;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  id?: string;
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const [uploading, setUploading] = useState(false);
  const [pendingName, setPendingName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const locked = disabled || uploading;
  const current = value.trim();
  const hasVideo = current.length > 0;

  async function begin(file: File) {
    if (busyRef.current || disabled) return;
    busyRef.current = true;
    setError(null);
    setPendingName(file.name);
    setUploading(true);
    onBusyChange?.(true);
    try {
      const uploaded = await uploadFile(file, "property_video", {
        maxBytes: PROPERTY_VIDEO_MAX_BYTES,
      });
      if (!uploaded.public_url) {
        setError(
          "The video uploaded, but Fanecto didn’t return a playable link. Try again.",
        );
        return;
      }
      onChange(uploaded.public_url);
    } catch (err) {
      setError(uploadErrorMessage(err));
    } finally {
      busyRef.current = false;
      setUploading(false);
      setPendingName(null);
      onBusyChange?.(false);
    }
  }

  function take(list: FileList | null) {
    const file = list?.[0];
    if (!file || locked) return;
    void begin(file);
  }

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor={inputId}>Walkthrough video</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          Optional. MP4, WebM, or MOV up to 100 MB.
        </p>
      </div>

      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept={PROPERTY_VIDEO_ACCEPT}
        className="sr-only"
        disabled={locked}
        onChange={(event) => {
          take(event.target.files);
          event.target.value = "";
        }}
      />

      {uploading ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-dashed border-border bg-card px-4 py-6 shadow-[var(--shadow-border)]"
        >
          <div className="flex items-center gap-3 text-sm font-medium">
            <span
              className="size-4 shrink-0 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground"
              aria-hidden
            />
            <span className="min-w-0 truncate">
              Uploading {pendingName || "video"}…
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-2/5 animate-pulse rounded-full bg-primary" />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Keep this page open until the upload finishes.
          </p>
        </div>
      ) : null}

      {!uploading && hasVideo ? (
        <div
          className="space-y-3"
          onDragEnter={(event) => {
            event.preventDefault();
            if (!locked) setDragOver(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            if (!locked) setDragOver(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragOver(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            take(event.dataTransfer.files);
          }}
        >
          {isDirectVideoUrl(current) ? (
            <video
              controls
              playsInline
              preload="metadata"
              src={current}
              className="aspect-video w-full rounded-2xl bg-black object-contain"
            >
              <a href={current}>Watch the walkthrough</a>
            </video>
          ) : (
            <div className="rounded-2xl bg-card px-4 py-3 shadow-[var(--shadow-border)]">
              <PropertyTourVideo url={current} />
              {isExternalTourLink(current) ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  This listing still uses an external tour link. Upload a video
                  to replace it.
                </p>
              ) : null}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={locked}
              onClick={() => inputRef.current?.click()}
            >
              Replace video
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-11"
              disabled={locked}
              onClick={() => {
                setError(null);
                onChange("");
              }}
            >
              Remove video
            </Button>
          </div>
          {dragOver ? (
            <p className="text-xs text-muted-foreground">
              Drop to replace this video.
            </p>
          ) : null}
        </div>
      ) : null}

      {!uploading && !hasVideo ? (
        <label
          htmlFor={inputId}
          onDragEnter={(event) => {
            event.preventDefault();
            if (!locked) setDragOver(true);
          }}
          onDragOver={(event) => {
            event.preventDefault();
            if (!locked) setDragOver(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragOver(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            take(event.dataTransfer.files);
          }}
          className={cn(
            "flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed bg-card px-4 py-6 text-center shadow-[var(--shadow-border)]",
            dragOver ? "border-primary bg-secondary" : "border-border",
            locked && "pointer-events-none opacity-60",
          )}
        >
          <Film className="size-5 text-muted-foreground" aria-hidden />
          <span className="text-sm font-medium">Upload video</span>
          <span className="text-xs text-muted-foreground">
            MP4, WebM, or MOV up to 100 MB
          </span>
        </label>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
