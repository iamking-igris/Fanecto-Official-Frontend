import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, ArrowRight, FileLock2, Maximize2, Minimize2, Minus, Plus, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { trustApi, trustError, documentLabels, type TrustReview } from "@/api/services/trust";
import { cn } from "@/lib/utils";

type Preview = { status: "loading" } | { status: "ready"; url: string; page: number } | { status: "error"; message: string } | { status: "expired" };
const PREVIEW_LIFETIME_MS = 120_000;

export function VerificationDocumentViewer({ review, kind, onClose }: { review: TrustReview; kind: string; onClose: () => void }) {
  const title = documentLabels[kind] ?? kind;
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState<number | null>(null);
  const [zoom, setZoom] = useState(100);
  const [expanded, setExpanded] = useState(false);
  const [reload, setReload] = useState(0);
  const [preview, setPreview] = useState<Preview>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    let url: string | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const release = () => {
      if (url) URL.revokeObjectURL(url);
      url = undefined;
    };
    setPreview({ status: "loading" });
    trustApi.preview(review.id, kind, review.revision, page, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(result.image);
      setTotal(result.pages);
      setPreview({ status: "ready", url, page: result.page });
      timer = setTimeout(() => {
        release();
        setPreview({ status: "expired" });
      }, PREVIEW_LIFETIME_MS);
    }).catch((error) => {
      if (!controller.signal.aborted) setPreview({ status: "error", message: trustError(error, "review") });
    });
    // Cancel stale requests and discard the image when changing documents,
    // changing pages, refreshing a review, or leaving the admin workspace.
    return () => { controller.abort(); if (timer) clearTimeout(timer); release(); };
  }, [review.id, review.revision, kind, page, reload]);

  const ready = preview.status === "ready" && preview.page === page;
  const loading = preview.status === "loading" || (preview.status === "ready" && !ready);
  const changePage = (next: number) => { setPage(next); setZoom(100); };
  const viewer = (large: boolean) => (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-2 sm:px-3">
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" aria-label="Previous page" disabled={loading || page <= 1} onClick={() => changePage(page - 1)}><ArrowLeft className="size-4" /></Button>
          <span className="whitespace-nowrap px-1 text-xs font-medium tabular-nums" aria-live="polite">{page} / {total ?? "—"}</span>
          <Button size="icon" variant="ghost" aria-label="Next page" disabled={loading || total === null || page >= total} onClick={() => changePage(page + 1)}><ArrowRight className="size-4" /></Button>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <Button size="icon" variant="ghost" aria-label="Zoom out" disabled={!ready || zoom <= 50} onClick={() => setZoom((z) => Math.max(50, z - 25))}><Minus className="size-4" /></Button>
          <Button size="sm" variant="ghost" aria-label="Reset zoom to fit width" disabled={!ready} onClick={() => setZoom(100)} className="min-w-12 px-1 text-xs tabular-nums">{zoom}%</Button>
          <Button size="icon" variant="ghost" aria-label="Zoom in" disabled={!ready || zoom >= 300} onClick={() => setZoom((z) => Math.min(300, z + 25))}><Plus className="size-4" /></Button>
          <Button size="icon" variant="ghost" aria-label={large ? "Exit expanded view" : "Expand document preview"} onClick={() => setExpanded(!large)}>{large ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}</Button>
        </div>
      </div>
      <div className={cn("min-w-0 overflow-auto bg-secondary/40 p-2 sm:p-4", large ? "min-h-0 flex-1" : "h-[min(58dvh,540px)] min-h-48")} aria-busy={loading}>
        {loading ? <div className="grid h-full min-h-32 place-items-center text-sm text-muted-foreground"><div className="flex items-center gap-2"><RefreshCw className="size-4 animate-spin" /> Preparing private preview…</div></div> :
        ready && preview.status === "ready" ? <img className="mx-auto block h-auto max-w-none rounded-sm bg-white shadow-sm" style={{ width: `${zoom}%` }} src={preview.url} alt={`${title}, page ${page}`} draggable={false} /> :
        <div className="grid h-full min-h-32 place-items-center"><div className="max-w-sm space-y-3 text-center"><AlertCircle className="mx-auto size-6 text-primary" /><p className="text-sm text-muted-foreground" role="status">{preview.status === "expired" ? "Private preview expired. Reopen to continue reviewing." : preview.status === "error" ? preview.message : "Document preview unavailable."}</p><Button size="sm" variant="outline" onClick={() => setReload((n) => n + 1)}><RefreshCw className="size-4" /> Reopen preview</Button></div></div>}
      </div>
      <div className="flex gap-2 border-t px-3 py-2 text-xs text-muted-foreground"><FileLock2 className="size-3.5 shrink-0" /><span>Private preview · expires after 2 minutes. Use the review panel to record your decision.</span></div>
    </div>
  );

  return <section className="overflow-hidden rounded-xl border bg-card" aria-label="Document preview">
    <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
      <h4 className="min-w-0 break-words text-sm font-semibold">{title}</h4>
      <Button size="icon" variant="ghost" aria-label="Close document preview" onClick={onClose}><X className="size-4" /></Button>
    </div>
    {!expanded && viewer(false)}
    <Dialog open={expanded} onOpenChange={setExpanded}>
      <DialogContent className="flex h-[92dvh] w-[calc(100%-1rem)] max-w-6xl flex-col gap-2 overflow-hidden p-3 sm:p-4">
        <div className="pr-8"><DialogTitle>{title}</DialogTitle><DialogDescription>Inspect the evidence page by page.</DialogDescription></div>
        {expanded && viewer(true)}
      </DialogContent>
    </Dialog>
  </section>;
}
