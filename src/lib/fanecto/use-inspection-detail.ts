import { useEffect, useState } from "react";
import * as api from "../../api/services/inspections";
import { retainInspectionReport } from "./inspection-display";
import { useFanecto } from "./store";

type Result = { key: string; loading: boolean; error?: string; reportError?: string };
export function useInspectionDetail(id?: string) {
  const viewer = useFanecto((s) => s.sessionUserId);
  const key = viewer && id ? viewer + ":" + id : "";
  const reportReady = useFanecto((s) => s.inspections.find((i) => i.id === id)?.reportStatus === "ready");
  const [result, setResult] = useState<Result>({ key: "", loading: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!id || !viewer) return;
    let cancelled = false;
    setResult({ key, loading: true });
    const active = () => !cancelled && useFanecto.getState().sessionUserId === viewer;
    void (async () => {
      try {
        const dto = await api.getInspection(id);
        if (!active()) return;
        const job = api.toInspection(dto);
        const quote = dto.latest_quote ? api.toQuote(dto.latest_quote, dto) : undefined;
        useFanecto.setState((s) => ({
          inspections: s.inspections.some((i) => i.id === id)
            ? s.inspections.map((i) => i.id === id ? retainInspectionReport(job, i) : i)
            : [job, ...s.inspections],
          inspectionQuotes: quote
            ? [quote, ...s.inspectionQuotes.filter((q) => q.id !== quote.id)]
            : s.inspectionQuotes,
        }));
        if (job.reportStatus === "ready") {
          try {
            const report = api.toReport(await api.getReport(id));
            if (!active()) return;
            useFanecto.setState((s) => ({
              inspections: s.inspections.map((i) => i.id === id ? { ...i, report } : i),
            }));
          } catch {
            if (active()) setResult({ key, loading: false, reportError: "Could not load the inspection report." });
            return;
          }
        }
        if (active()) setResult({ key, loading: false });
      } catch (err) {
        const status = (err as { status?: number } | undefined)?.status;
        if (active()) setResult({
          key, loading: false,
          error: status === 404 || status === 403 ? "Inspection unavailable." : "Could not load the inspection. Please try again.",
        });
      }
    })();
    return () => { cancelled = true; };
  }, [key, id, viewer, attempt, reportReady]);
  return {
    loading: !!key && (result.key !== key || result.loading),
    error: result.key === key ? result.error : undefined,
    reportError: result.key === key ? result.reportError : undefined,
    retry: () => setAttempt((n) => n + 1),
  };
}

/** Refresh jobs when entering the workspace or returning from the payment tab. */
export function useInspectionFeed() {
  const viewer = useFanecto((s) => s.sessionUserId);
  const loader = useFanecto((s) => s.loaders.inspections);
  const load = useFanecto((s) => s.loadInspections);
  useEffect(() => {
    if (!viewer) return;
    const refresh = () => { void load(); };
    refresh();
    const onFocus = () => { void load({ force: true }); };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [viewer, load]);
  return { ...loader, retry: () => { void load({ force: true }); } };
}
