import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/fanecto/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset, resetPassword, verifyEmail } from "@/api/services/auth";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPage,
  head: () => ({ meta: [{ name: "referrer", content: "no-referrer" }] }),
});

function ForgotPage() {
  const [mode, setMode] = useState<"request" | "reset" | "verify">("request");
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const query = new URLSearchParams(window.location.hash.slice(1));
    const linkToken = query.get("token");
    const action = query.get("mode");
    if (linkToken && (action === "reset" || action === "verify")) {
      setToken(linkToken);
      setMode(action);
      // Keep bearer account links out of browser history and server logs.
      window.history.replaceState(window.history.state, "", window.location.pathname);
    }
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (mode === "reset" && (password.length < 8 || password !== confirm)) {
      setError("Use at least 8 characters and ensure the passwords match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (mode === "request") await requestPasswordReset(email);
      if (mode === "reset") await resetPassword(token, password);
      if (mode === "verify") await verifyEmail(token);
      setPassword("");
      setConfirm("");
      setToken("");
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <Logo />
      <h1 className="mt-8 font-display text-3xl">{mode === "verify" ? "Verify your email" : mode === "reset" ? "Choose a new password" : "Reset password"}</h1>
      {sent ? <p role="status" className="mt-3 rounded-xl border bg-secondary/40 p-4 text-sm">
        {mode === "request" ? <> <span className="block font-semibold">Check your inbox</span><span className="mt-1 block">Your recovery request has been received. Check your email and spam folder for the next steps. If nothing arrives in a few minutes, try again or check the email address you entered.</span></> : mode === "verify" ? "Your email address has been verified." : "Your password has been changed. Sign in again with your new password."}
      </p> : (
        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === "request" ? <div><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1.5" disabled={busy}/></div> : mode === "reset" ? <>
            <div><Label htmlFor="password">New password</Label><Input id="password" type="password" minLength={8} maxLength={128} autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} disabled={busy} className="mt-1.5"/></div>
            <div><Label htmlFor="confirm">Confirm password</Label><Input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} disabled={busy} className="mt-1.5"/></div>
          </> : <p className="text-sm text-muted-foreground">Confirm the email address associated with your Fanecto account.</p>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : mode === "request" ? "Send reset link" : mode === "verify" ? "Verify email" : "Update password"}</Button>
        </form>
      )}
      {mode === "request" && sent && <Button type="button" variant="outline" className="mt-4" onClick={() => { setSent(false); setError(""); }}>Try again</Button>}
      {mode === "reset" && !sent && <Button type="button" variant="ghost" className="mt-2" onClick={() => { setMode("request"); setToken(""); setError(""); }}>Request a new link</Button>}
      <Link to="/login" className="mt-6 text-sm text-primary">Back to sign in</Link>
    </div>
  );
}
