import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function InspectionMedia({ url, video = false, onRetry, compact = false }: {
  url: string;
  video?: boolean;
  onRetry: () => void;
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [url]);
  if (failed || !/^https?:\/\//i.test(url)) {
    return <div className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border bg-secondary/30 p-3 text-center text-xs text-muted-foreground">
      {video ? "Video" : "Photo"} could not load.
      <Button type="button" variant="outline" size="sm" onClick={() => { setFailed(false); onRetry(); }}>Refresh link</Button>
    </div>;
  }
  return video ? (
    <video key={url} src={url} controls playsInline preload="metadata" onError={() => setFailed(true)} className="max-h-96 w-full rounded-xl bg-black" />
  ) : (
    <a href={url} target="_blank" rel="noreferrer" className="block">
      <img src={url} alt="Inspection evidence" loading="lazy" onError={() => setFailed(true)}
        className={compact ? "size-20 rounded-lg object-cover" : "aspect-square w-full rounded-lg bg-secondary object-cover"} />
    </a>
  );
}

export function InspectionMediaNotice({ unavailable, onRetry }: {
  unavailable?: { legacy: number; temporary: number };
  onRetry: () => void;
}) {
  if (!unavailable?.legacy && !unavailable?.temporary) return null;
  return <div role="status" className="space-y-2 rounded-xl border bg-secondary/40 p-3 text-sm text-muted-foreground">
    {unavailable.legacy > 0 && <p>{unavailable.legacy} older attachment(s) were not uploaded to storage and cannot be viewed. The written report is still available.</p>}
    {unavailable.temporary > 0 && <><p>Some attachments could not be loaded.</p><Button type="button" variant="outline" size="sm" onClick={onRetry}>Retry media</Button></>}
  </div>;
}
