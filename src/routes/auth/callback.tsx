import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/fanecto/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { completeGoogle, readGoogleVerifier, clearGoogleVerifier } from "@/api/services/auth";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/auth/callback")({ component: AuthCallbackPage });

type Phase = "working" | "link" | "profile" | "failed";

function AuthCallbackPage() {
  const navigate = useNavigate({ from: "/auth/callback" });
  const [phase, setPhase] = useState<Phase>("working");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const attempt = useRef<{ handoff: string; verifier: string } | null>(null);
  const started = useRef(false);

  async function finish(extra: { password?: string; phone?: string } = {}) {
    if (!attempt.current) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await completeGoogle(attempt.current.handoff, attempt.current.verifier, extra);
      switch (result.status) {
        case "authenticated":
          attempt.current = null;
          setPassword("");
          useFanecto.getState().setSessionUser(result.user);
          await navigate({ to: ROLE_HOME[result.user.role], replace: true });
          return;
        case "link_required":
          setPhase("link"); return;
        case "profile_required":
          setPhase("profile"); return;
        case "invalid_password":
          setPhase("link"); setPassword(""); setMessage("Incorrect Fanecto password. Please try again."); return;
        case "invalid_phone":
          setPhase("profile"); setMessage("Enter a valid phone number."); return;
        default:
          attempt.current = null;
          setPassword("");
          setPhase("failed"); setMessage(describeError(result.status)); return;
      }
    } catch {
      attempt.current = null;
      clearGoogleVerifier();
      setPassword("");
      setPhase("failed");
      setMessage("Couldn't complete sign-in. Please start again from the sign-in page.");
    } finally { setBusy(false); }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Only a one-time handoff is in the fragment; never accept JWTs in URLs.
    const params = new URLSearchParams(window.location.hash.slice(1));
    const handoff = params.get("handoff");
    const error = params.get("error");
    window.history.replaceState(window.history.state, "", window.location.pathname);
    const verifier = readGoogleVerifier();
    if (error || !handoff || !verifier) {
      clearGoogleVerifier();
      setPhase("failed");
      setMessage(describeError(error || "expired"));
      return;
    }
    attempt.current = { handoff, verifier };
    void finish();
  }, []);

  return <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-5 py-10 sm:px-8">
    <Logo />
    <div className="mt-8 rounded-2xl border bg-card p-5 sm:p-7">
      <div className="mb-4 grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
        {phase === "working" ? <Loader2 className="size-5 animate-spin" /> : <ShieldCheck className="size-5" />}
      </div>
      <h1 className="font-display text-3xl tracking-tight">{phase === "working" ? "Signing you in…" : phase === "link" ? "Connect your existing account" : phase === "profile" ? "Complete your account" : "Sign-in didn’t complete"}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {phase === "working" ? "Verifying your Google account securely." : phase === "link" ? "Enter your existing Fanecto password to connect Google to your account. Your account type and verification status will stay the same." : phase === "profile" ? "Add your phone number to finish your Fanecto registration. You won’t need a separate password." : message}
      </p>
      {phase === "link" && <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); if (!busy) void finish({ password }); }}>
        <div><Label htmlFor="existing-password">Fanecto password</Label><div className="relative mt-1.5">
          <Input id="existing-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required maxLength={128} className="pr-16" disabled={busy} />
          <button type="button" className="absolute inset-y-0 right-0 px-3 text-sm text-primary" onClick={() => setShowPassword(v => !v)}>{showPassword ? "Hide" : "Show"}</button>
        </div></div>
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        <Button className="w-full" type="submit" disabled={busy || !password}>{busy ? "Connecting…" : "Connect Google and sign in"}</Button>
        <Link to="/forgot-password" className="block text-center text-sm font-medium text-primary" onClick={clearGoogleVerifier}>Forgot password?</Link>
      </form>}
      {phase === "profile" && <form className="mt-5 space-y-4" onSubmit={e => { e.preventDefault(); if (!busy) void finish({ phone }); }}>
        <div><Label htmlFor="google-phone">Phone number</Label><Input id="google-phone" type="tel" autoComplete="tel" className="mt-1.5" required maxLength={32} value={phone} onChange={e => setPhone(e.target.value)} disabled={busy} /></div>
        {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
        <Button className="w-full" type="submit" disabled={busy || !phone.trim()}>{busy ? "Creating account…" : "Create account"}</Button>
      </form>}
      {phase !== "working" && <div className="mt-5 flex flex-col gap-3 text-center text-sm">
        <Link to="/login" className="font-medium text-primary" onClick={clearGoogleVerifier}>Back to sign in</Link>
        {phase === "failed" && <Link to="/register" className="font-medium text-primary">Create an account instead</Link>}
      </div>}
    </div>
  </main>;
}

function describeError(error: string) {
  switch (error) {
    case "not_configured": return "Google sign-in isn’t configured yet. Use email and password instead.";
    case "access_denied": return "Google sign-in was cancelled. You can try again.";
    case "state_mismatch":
    case "expired": return "This sign-in attempt expired or was opened in a different browser. Start again from the same tab.";
    case "admin_password": return "Admin accounts must sign in with their Fanecto password.";
    case "blocked": return "This account cannot sign in right now. Contact Fanecto support.";
    case "registration_required": return "No Fanecto account is connected to this Google account yet. Choose Create an account and select your account type.";
    case "signups_closed": return "New sign-ups are currently paused.";
    case "role_signups_closed": return "Apartment seeker registration is not open yet. Existing accounts can still sign in.";
    case "link_unavailable": return "This Google account cannot be linked automatically. Sign in using your existing method or contact support.";
    default: return "Google sign-in couldn't be completed. Please try again or sign in with email.";
  }
}
