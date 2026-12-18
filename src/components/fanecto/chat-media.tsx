import { useEffect, useRef, useState } from "react";
import { FileText, Image as Photo, Pause, Play, RotateCw } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { attachmentUrl } from "@/api/services/messaging";
import type { ChatAttachment } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

export function clock(seconds: number) {
  const n = Math.max(0, Math.floor(seconds));
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}

export function VoiceBubble({
  url,
  duration,
  mine,
  onError,
}: {
  url: string;
  duration: number;
  mine?: boolean;
  onError?: () => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [length, setLength] = useState(duration);
  const progress = length ? Math.min(position / length, 1) : 0;
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <button
        type="button"
        aria-label={playing ? "Pause voice note" : "Play voice note"}
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full",
          mine ? "bg-white/20" : "bg-primary text-primary-foreground",
        )}
        onClick={() => {
          const el = audio.current;
          if (!el) return;
          if (!el.paused) return el.pause();
          document.querySelectorAll<HTMLAudioElement>("audio[data-chat-audio]").forEach((other) => {
            if (other !== el) other.pause();
          });
          void el.play().catch((err) => {
            if (err.name !== "AbortError") onError?.();
          });
        }}
      >
        {playing ? (
          <Pause className="size-4 fill-current" />
        ) : (
          <Play className="size-4 fill-current" />
        )}
      </button>
      <div className="min-w-0 flex-1">
        <div className="relative flex h-6 items-center">
          <div className="h-1 w-full rounded-full bg-current opacity-20" />
          <div
            className="absolute h-1 rounded-full bg-current"
            style={{ width: progress * 100 + "%" }}
          />
          <div
            className="absolute size-2.5 -translate-x-1/2 rounded-full bg-current"
            style={{ left: progress * 100 + "%" }}
          />
          <input
            className="absolute h-8 w-full cursor-pointer opacity-0 focus-visible:opacity-100"
            type="range"
            aria-label="Seek voice note"
            min={0}
            max={length || 1}
            step={0.1}
            disabled={!length}
            value={Math.min(position, length)}
            onChange={(e) => {
              if (audio.current) audio.current.currentTime = Number(e.target.value);
              setPosition(Number(e.target.value));
            }}
          />
        </div>
        <div className="flex justify-between text-[11px] tabular-nums leading-4 opacity-85">
          <span>{clock(position)}</span>
          <span>{length ? clock(length) : "Audio"}</span>
        </div>
      </div>
      <audio
        ref={audio}
        data-chat-audio
        src={url}
        preload="metadata"
        className="hidden"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onDurationChange={(e) => {
          const value = e.currentTarget.duration;
          if (Number.isFinite(value) && value > 0) setLength(Math.max(1, Math.round(value)));
        }}
        onTimeUpdate={(e) => setPosition(e.currentTarget.currentTime)}
        onEnded={(e) => {
          e.currentTarget.currentTime = 0;
          setPosition(0);
          setPlaying(false);
        }}
        onError={onError}
      />
    </div>
  );
}

export function AttachmentBubble({
  attachment,
  mine,
}: {
  attachment: ChatAttachment;
  mine: boolean;
}) {
  const { messageId, conversationId, attachmentIndex, name, kind, previewUrl } = attachment;
  const root = useRef<HTMLDivElement>(null);
  const [requested, setRequested] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [url, setUrl] = useState(previewUrl);
  const media = kind === "audio" || kind === "image";

  // Resolve private media only near the viewport. The three-second poll
  // creates new objects, so depend on the stable message coordinates instead.
  useEffect(() => {
    if (!media || requested || !root.current || previewUrl) return;
    if (typeof IntersectionObserver === "undefined") return setRequested(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setRequested(true);
      },
      { rootMargin: "160px 0px" },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [media, requested, previewUrl]);

  useEffect(() => {
    if (!requested) return;
    if (!messageId || !conversationId || attachmentIndex == null) {
      setFailed(true);
      return;
    }
    let stale = false;
    void attachmentUrl(conversationId, messageId, attachmentIndex)
      .then((result) => {
        if (!stale) setUrl(result.url);
      })
      .catch(() => {
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
    };
  }, [requested, attempt, messageId, conversationId, attachmentIndex]);

  return (
    <div ref={root} className={cn("max-w-full text-xs", kind === "image" ? "w-64" : "w-52")}>
      {failed ? (
        <button
          type="button"
          className="flex min-h-11 items-center gap-2 text-left"
          onClick={() => {
            setUrl(undefined);
            setFailed(false);
            setRequested(true);
            setAttempt((n) => n + 1);
          }}
        >
          <RotateCw className="size-4 shrink-0" /> Retry{" "}
          {kind === "image" ? "photo" : kind === "audio" ? "audio" : "file"}
        </button>
      ) : !media ? (
        <div className="flex items-center gap-2 py-1">
          <FileText className="size-5 shrink-0" />
          <div className="min-w-0">
            <p className="truncate font-semibold">{name}</p>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer" className="underline">
                Open file
              </a>
            ) : (
              <button
                type="button"
                disabled={requested}
                onClick={() => setRequested(true)}
                className="underline"
              >
                {requested ? "Loading…" : "Get file · " + Math.ceil(attachment.size / 1024) + " KB"}
              </button>
            )}
          </div>
        </div>
      ) : !url ? (
        <div
          role="status"
          aria-label="Loading attachment"
          className={cn(
            "grid animate-pulse place-items-center rounded-xl bg-black/10",
            kind === "image" ? "aspect-[4/3]" : "h-10",
          )}
        >
          {kind === "image" ? <Photo className="size-5" /> : "Loading audio…"}
        </div>
      ) : kind === "audio" ? (
        <VoiceBubble
          url={url}
          duration={attachment.duration ?? 0}
          mine={mine}
          onError={() => setFailed(true)}
        />
      ) : (
        <Dialog>
          <DialogTrigger asChild>
            <button
              type="button"
              className="block w-full cursor-zoom-in"
              aria-label={"Enlarge " + name}
            >
              <img
                src={url}
                alt={name}
                onError={() => setFailed(true)}
                className="mx-auto max-h-72 max-w-full rounded-xl object-contain"
              />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl grid-cols-1 gap-2 p-3" aria-describedby={undefined}>
            <DialogTitle className="truncate pr-10 text-sm">{name}</DialogTitle>
            <img
              src={url}
              alt={name}
              className="max-h-[80dvh] w-full rounded-lg object-contain"
              onError={() => setFailed(true)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
