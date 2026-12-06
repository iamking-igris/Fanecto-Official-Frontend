import { useEffect, useState } from "react";
import { apiBaseUrl, isBackendConfigured } from "@/api/config";

/**
 * Development-only "backend not connected" notice (D5).
 *
 * Shown only in development builds, and only while the app genuinely has no
 * working backend behind it:
 *  - `VITE_API_BASE_URL` is unset, or
 *  - the configured backend does not answer its health probe.
 *
 * It exists so an unconnected frontend can never be mistaken for an integrated
 * one. Once the backend answers, the banner disappears on its own — it is not a
 * toggle and it is never faked the other way either.
 */
export function BackendStatusNotice() {
  const [reachable, setReachable] = useState<boolean | null>(null);

  useEffect(() => {
    if (!import.meta.env.DEV || !isBackendConfigured()) return;
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    fetch(`${apiBaseUrl()}/health`, { signal: controller.signal })
      .then((res) => {
        if (!cancelled) setReachable(res.ok);
      })
      .catch(() => {
        if (!cancelled) setReachable(false);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  if (!import.meta.env.DEV) return null;

  const configured = isBackendConfigured();
  if (!configured) {
    return (
      <NoticeBar>
        <span className="font-semibold uppercase tracking-[0.12em]">Development preview</span>
        {" — "}
        <span className="font-medium">backend not connected.</span>{" "}
        VITE_API_BASE_URL is not set, so the app makes no network calls. Records are empty by design
        until FastAPI supplies real data — nothing on screen is real, seeded or simulated.
      </NoticeBar>
    );
  }
  if (reachable === false) {
    return (
      <NoticeBar>
        <span className="font-semibold uppercase tracking-[0.12em]">Development preview</span>
        {" — "}
        <span className="font-medium">backend unreachable.</span>{" "}
        The configured API origin did not answer its health check. Screens show empty/error states
        until FastAPI is running again — nothing is faked to cover the gap.
      </NoticeBar>
    );
  }
  return null;
}

function NoticeBar({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-[70] border-t border-dashed border-amber-700/50 bg-amber-50/95 px-4 py-2 text-center text-xs leading-relaxed text-amber-950 shadow-[0_-1px_0_rgba(0,0,0,0.04)] backdrop-blur sm:text-left sm:px-6"
    >
      {children}
    </div>
  );
}
