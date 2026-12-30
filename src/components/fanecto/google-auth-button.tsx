import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { startGoogle } from "@/api/services/auth";
import type { Role } from "@/lib/fanecto/types";

export function GoogleAuthButton({ intent, role, disabled = false }: { intent: "login" | "register"; role?: Role; disabled?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const reset = (event: PageTransitionEvent) => { if (event.persisted) setBusy(false); };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  async function begin() {
    if (busy || disabled) return;
    setBusy(true);
    setNotice("");
    try {
      const result = await startGoogle(intent, role);
      if (result.configured && result.authorization_url) {
        window.location.assign(result.authorization_url);
        return;
      }
      setNotice(result.message || "Google sign-in is temporarily unavailable. Continue with email instead.");
    } catch {
      setNotice("Couldn't start Google sign-in. Please try again in this browser, or use email instead.");
    }
    setBusy(false);
  }

  return <div className="space-y-2">
    <button
      type="button"
      disabled={busy || disabled}
      onClick={begin}
      className="relative flex min-h-12 w-full items-center justify-center gap-3 rounded-lg border border-[#747775] bg-white px-4 py-3 text-[14px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f2f5fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
      style={{ fontFamily: "Roboto, Arial, sans-serif" }}
    >
      {busy ? <Loader2 className="size-[18px] animate-spin" aria-hidden="true" /> : <svg aria-hidden="true" viewBox="0 0 48 48" className="size-[18px] shrink-0">
        <path fill="#4285f4" d="M43.61 24.46c0-1.36-.12-2.67-.35-3.94H24v7.46h11a9.41 9.41 0 0 1-4.08 6.17v5.13h6.61c3.88-3.58 6.08-8.85 6.08-14.82z"/>
        <path fill="#34a853" d="M24 44c5.51 0 10.12-1.83 13.49-4.72l-6.61-5.13c-1.83 1.23-4.16 1.96-6.88 1.96-5.33 0-9.85-3.59-11.46-8.42H5.73v5.28A20 20 0 0 0 24 44z"/>
        <path fill="#fbbc05" d="M12.54 27.69a12 12 0 0 1 0-7.38v-5.28H5.73a20 20 0 0 0 0 17.94z"/>
        <path fill="#ea4335" d="M24 11.89c3.03 0 5.75 1.04 7.89 3.09l5.92-5.92A19.2 19.2 0 0 0 24 4 20 20 0 0 0 5.73 15.03l6.81 5.28C14.15 15.48 18.67 11.89 24 11.89z"/>
      </svg>}
      {busy ? "Connecting to Google…" : "Continue with Google"}
    </button>
    {notice && <p role="alert" className="rounded-lg border border-border bg-secondary/50 px-3 py-2 text-sm text-muted-foreground">{notice}</p>}
  </div>;
}

export function AuthDivider({ label = "or continue with email" }: { label?: string }) {
  return <div className="flex items-center gap-3 py-1 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" /><span>{label}</span><span className="h-px flex-1 bg-border" /></div>;
}
