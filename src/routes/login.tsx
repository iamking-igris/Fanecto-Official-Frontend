import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/fanecto/auth-layout";
import { GoogleAuthButton, AuthDivider } from "@/components/fanecto/google-auth-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { endpointStatus, isApiError } from "@/api";
import { login } from "@/api/services/auth";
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
  endpointStatus("auth.login") === "agreed" &&
  endpointStatus("auth.session") === "agreed";

function LoginPage() {
  const [showPw, setShowPw] = useState(false);
  const navigate = useNavigate({ from: "/login" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [retryUntil, setRetryUntil] = useState(0);
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (!retryUntil) return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((retryUntil - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) {
        setRetryUntil(0);
        setFormError((previous) => previous === "Too many sign-in attempts. Please wait before trying again." ? null : previous);
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [retryUntil]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!authReady || submitting || Date.now() < retryUntil) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const user = await login({ email, password });
      useFanecto.getState().setSessionUser(user);
      toast.success(
        user.displayName
          ? `Welcome back, ${user.displayName.split(" ")[0]}`
          : "Welcome back",
      );
      await navigate({ to: ROLE_HOME[user.role] });
    } catch (err) {
      if (isApiError(err)) {
        if (err.kind === "rate_limited") {
          const seconds = Math.max(1, err.retryAfterSeconds ?? 60);
          setRemaining(seconds);
          setRetryUntil(Date.now() + seconds * 1000);
          setFormError("Too many sign-in attempts. Please wait before trying again.");
        } else if (err.kind === "unauthorized")
          setFormError("Invalid email or password.");
        else if (err.kind === "forbidden")
          setFormError(
            "This account is suspended. Contact support to restore access.",
          );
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

  return (
    <AuthLayout>
      <h1 className="mt-8 font-display text-3xl">Sign in</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Welcome back to Fanecto.
      </p>
      <div className="mt-6 space-y-4"><GoogleAuthButton intent="login" disabled={submitting} /><AuthDivider /></div>
      <form className="mt-4 space-y-4" onSubmit={onSubmit}>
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
          <div className="relative mt-1.5">
            <Input
              id="pw"
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-16"
              maxLength={128}
              autoComplete="current-password"
              required
              disabled={!authReady || submitting}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 px-3 text-sm font-medium text-primary"
              onClick={() => setShowPw((v) => !v)}
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
        </div>
        <Link to="/forgot-password" className="block text-right text-sm font-medium text-primary">Forgot password?</Link>
        {formError ? (
          <p
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            role="alert"
          >
            {formError}
            {remaining > 0 && <span className="block mt-1">Try again in {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}.</span>}
          </p>
        ) : null}
        <Button
          type="submit"
          className="w-full"
          disabled={!authReady || submitting || remaining > 0}
        >
          {remaining > 0 ? "Please wait…" : submitting ? "Signing in…" : "Sign in"}
        </Button>
        {authReady ? null : (
          <p
            className="rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground"
            role="status"
          >
            <span className="font-medium text-foreground">
              Sign-in pending backend connection.
            </span>{" "}
            Authentication is not wired to the backend yet, so this form is
            disabled until the sign-in contract is agreed and implemented.
          </p>
        )}
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link to="/register" className="font-medium text-primary">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
