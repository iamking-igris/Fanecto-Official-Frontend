import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Logo } from "@/components/fanecto/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { endpointStatus, isApiError } from "@/api";
import { login, startGoogle } from "@/api/services/auth";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/login")({ component: LoginPage });

/**
 * Sign-in page — wired to FastAPI (`POST /api/v1/auth/login`, agreed).
 *
 * The backend is the authority: on success it returns the JWT + user profile,
 * which the session bootstrap keeps in tab-scoped storage. Failures render
 * safe, user-facing copy — never raw server detail.
 */
const authReady =
  endpointStatus("auth.login") === "agreed" && endpointStatus("auth.session") === "agreed";

function LoginPage() {
  const navigate = useNavigate({ from: "/login" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleState, setGoogleState] = useState<"idle" | "checking" | "redirecting">("idle");
  const [googleNotice, setGoogleNotice] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!authReady || submitting) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      useFanecto.getState().setSessionUser(user);
      toast.success(user.displayName ? `Welcome back, ${user.displayName.split(" ")[0]}` : "Welcome back");
      await navigate({ to: ROLE_HOME[user.role] });
    } catch (err) {
      if (isApiError(err)) {
        if (err.kind === "unauthorized") setFormError("Invalid email or password.");
        else if (err.kind === "forbidden")
          setFormError("This account is suspended. Contact support to restore access.");
        else if (err.kind === "not_configured")
          setFormError("Sign-in isn’t connected to the backend yet.");
        else setFormError(err.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function onGoogle() {
    if (googleState !== "idle") return;
    setGoogleNotice(null);
    setGoogleState("checking");
    try {
      const res = await startGoogle();
      if (res.configured && res.authorization_url) {
        setGoogleState("redirecting");
        // Follow the backend's PKCE authorization redirect; the callback
        // returns to the app's /auth/callback with the session.
        window.location.assign(res.authorization_url);
        return;
      }
      setGoogleState("idle");
      setGoogleNotice(
        res.message ??
          "Google sign-in isn’t configured on this server yet. Sign in with email and password instead.",
      );
    } catch (err) {
      setGoogleState("idle");
      setGoogleNotice(
        isApiError(err) && err.kind === "not_configured"
          ? "Sign-in isn’t connected to the backend yet."
          : "Couldn’t reach the server to start Google sign-in. Try again.",
      );
    }
  }

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto grid min-h-dvh max-w-5xl lg:grid-cols-2">
        <div className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-160058515434-0ef3d11aceac?auto=format&fit=crop&w=1400&q=80"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-charcoal/45" />
          <div className="absolute bottom-10 left-10 right-10 text-card">
            <p className="font-display text-3xl">Homes first. Trust close behind.</p>
          </div>
        </div>
        <div className="flex flex-col justify-center px-6 py-12">
          <Logo />
          <h1 className="mt-8 font-display text-3xl">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Use the email and password from your Fanecto account.
          </p>
          <form className="mt-6 space-y-4" onSubmit={onSubmit}>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5"
                required
                autoComplete="email"
                disabled={!authReady || submitting}
              />
            </div>
            <div>
              <Label htmlFor="pw">Password</Label>
              <Input
                id="pw"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5"
                autoComplete="current-password"
                required
                disabled={!authReady || submitting}
              />
            </div>
            {formError ? (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
                role="alert"
              >
                {formError}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={!authReady || submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
            {authReady ? null : (
              <p
                className="rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground"
                role="status"
              >
                <span className="font-medium text-foreground">Sign-in pending backend connection.</span>{" "}
                Authentication is not wired to the backend yet, so this form is disabled until the
                sign-in contract is agreed and implemented.
              </p>
            )}
          </form>

          <div className="mt-4">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={onGoogle}
              disabled={googleState === "checking" || googleState === "redirecting"}
            >
              {googleState === "redirecting"
                ? "Redirecting to Google…"
                : googleState === "checking"
                  ? "Checking…"
                  : "Continue with Google"}
            </Button>
            {googleNotice ? (
              <p
                className="mt-2 rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-xs text-muted-foreground"
                role="status"
              >
                {googleNotice}
              </p>
            ) : null}
          </div>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{" "}
            <Link to="/register" className="font-medium text-primary">
              Create an account
            </Link>
            {" · "}
            <Link to="/register" search={{ role: "inspector" }} className="font-medium text-primary">
              Become an inspector
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
