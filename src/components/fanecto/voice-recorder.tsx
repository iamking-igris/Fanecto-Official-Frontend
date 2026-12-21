import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Pause, Play, Square, Trash2 } from "lucide-react";
import { clock } from "./chat-media";

const MAX_SECONDS = 300;
export type VoiceDraft = { url: string; duration: number };

type RecorderProps = {
  onReady: (draft: VoiceDraft) => void;
  onCancel: () => void;
  onError: (message: string) => void;
  onRecordingChange?: (recording: boolean) => void;
};

// Only mounted for an active recording. Each attempt owns its stream, timer
// and chunks, even if a permission dialog outlives the original conversation.
export function VoiceRecorder({ onReady, onCancel, onError, onRecordingChange }: RecorderProps) {
  const [phase, setPhase] = useState<"starting" | "recording" | "paused" | "finishing">("starting");
  useEffect(() => {
    onRecordingChange?.(phase === "recording");
    return () => onRecordingChange?.(false);
  }, [phase, onRecordingChange]);
  const [seconds, setSeconds] = useState(0);
  const [levels, setLevels] = useState<number[]>([]);
  const controls = useRef<{ stop: () => void; toggle: () => void } | null>(null);
  const callbacks = useRef({ onReady, onError });
  callbacks.current = { onReady, onError };

  useEffect(() => {
    let closed = false;
    let recorder: MediaRecorder | undefined;
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;
    let interval: number | undefined;

    function release() {
      closed = true;
      controls.current = null;
      window.clearInterval(interval);
      if (recorder && recorder.state !== "inactive") recorder.stop();
      stream?.getTracks().forEach((track) => track.stop());
      if (context && context.state !== "closed") void context.close();
    }

    function fail(message: string) {
      if (closed) return;
      release();
      callbacks.current.onError(message);
    }

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        fail("This browser can’t record voice notes. You can attach an audio file instead.");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (closed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const mimeType = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find(
          (type) => MediaRecorder.isTypeSupported(type),
        );
        const mr = (recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined));
        const chunks: Blob[] = [];
        let elapsed = 0;
        let since = performance.now();
        const time = () => elapsed + (mr.state === "recording" ? performance.now() - since : 0);
        mr.ondataavailable = (e) => {
          if (!closed && e.data.size) chunks.push(e.data);
        };
        mr.onerror = () => fail("Recording was interrupted. Please try again.");
        mr.onstop = () => {
          if (closed) return;
          const blob = new Blob(chunks, { type: mr.mimeType || chunks[0]?.type || "audio/webm" });
          if (!blob.size || blob.size > 8 * 1024 * 1024) {
            fail("Recording is empty or exceeds 8 MB. Please try again.");
            return;
          }
          release();
          callbacks.current.onReady({
            url: URL.createObjectURL(blob),
            duration: Math.max(1, Math.round(elapsed / 1000)),
          });
        };

        let analyser: AnalyserNode | undefined;
        const samples = new Uint8Array(1024);
        try {
          context = new AudioContext();
          analyser = context.createAnalyser();
          analyser.fftSize = samples.length;
          context.createMediaStreamSource(stream).connect(analyser);
          void context.resume().catch(() => {});
        } catch {
          // Meter support is optional; audio capture does not depend on it.
          analyser = undefined;
        }
        const stop = () => {
          if (mr.state === "inactive") return;
          elapsed = time();
          setPhase("finishing");
          mr.stop();
        };
        controls.current = {
          stop,
          toggle() {
            if (mr.state === "recording") {
              elapsed = time();
              mr.pause();
              setPhase("paused");
            } else if (mr.state === "paused") {
              since = performance.now();
              mr.resume();
              setPhase("recording");
            }
          },
        };
        mr.start();
        since = performance.now();
        setPhase("recording");
        interval = window.setInterval(() => {
          if (mr.state !== "recording") return;
          const seconds = time() / 1000;
          setSeconds(Math.floor(seconds));
          if (seconds >= MAX_SECONDS) return stop();
          if (!analyser) return;
          analyser.getByteTimeDomainData(samples);
          const peak = samples.reduce((m, sample) => Math.max(m, Math.abs(sample - 128)), 0);
          setLevels((prev) => [...prev.slice(-23), Math.min(22, 3 + peak * 0.65)]);
        }, 85);
      } catch (err) {
        fail(
          err instanceof DOMException && err.name === "NotAllowedError"
            ? "Allow microphone access in your browser to record a voice note."
            : "Could not start the microphone. Check your device and try again.",
        );
      }
    }
    void start();
    return release;
  }, []);

  const paused = phase === "paused";
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-primary/15 bg-primary/5 p-1.5">
      <button
        type="button"
        aria-label="Discard recording"
        className="grid size-10 shrink-0 place-items-center rounded-full text-destructive hover:bg-destructive/10"
        onClick={onCancel}
      >
        <Trash2 className="size-5" />
      </button>
      {phase === "starting" || phase === "finishing" ? (
        <div role="status" className="flex items-center gap-2 text-xs">
          <LoaderCircle className="size-4 animate-spin" />
          {phase === "starting" ? "Opening microphone…" : "Preparing preview…"}
        </div>
      ) : (
        <>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-medium tabular-nums">
              <span className={paused ? "text-muted-foreground" : "text-primary"}>
                {paused ? "Paused" : "Recording"}
              </span>
              {clock(seconds)}
            </div>
            <div className="mt-0.5 flex h-6 items-center gap-0.5" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <span
                  key={i}
                  className="min-w-0 flex-1 rounded-full bg-primary/75"
                  style={{ height: levels[i - 24 + levels.length] ?? 3 }}
                />
              ))}
            </div>
          </div>
          <button
            type="button"
            aria-label={paused ? "Resume recording" : "Pause recording"}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-primary"
            onClick={() => controls.current?.toggle()}
          >
            {paused ? (
              <Play className="size-4 fill-current" />
            ) : (
              <Pause className="size-4 fill-current" />
            )}
          </button>
          <button
            type="button"
            aria-label="Stop and preview"
            title="Stop and preview"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
            onClick={() => controls.current?.stop()}
          >
            <Square className="size-4 fill-current" />
          </button>
        </>
      )}
    </div>
  );
}

