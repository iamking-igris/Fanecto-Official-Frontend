import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Logo } from "@/components/fanecto/logo";
import { isApiError } from "@/api";
import { setAccessToken } from "@/api/session";
import { fetchMe } from "@/api/services/auth";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import { useFanecto } from "@/lib/fanecto/store";

const searchSchema = z.object({
  /** Set by the backend's OAuth callback redirect once GOOGLE_* is configured. */
  token: z.string().optional(),
  /** Backend-reported failure (missing config, state mismatch, Google error). */
  error: z.string().optional(),
  code: z.string().optional(),
  state: z.string().optional(),
});

export const Route = createFileRoute("/auth/callback")({
  component: AuthCallbackPage,
  validateSearch: searchSchema,
});

/**
 * Landing page for the backend's Google OAuth callback.
 *
 * The backend owns the OAuth exchange (PKCE, `GOOGLE_CLIENT_ID/SECRET`); this
 * page only consumes the session it hands back. It never talks to Google
 * directly, never sees the client secret, and never fabricates a session —
 * if no valid token arrives it says so and offers normal sign-in.
 */
function AuthCallbackPage() {
  const { token, error } = Route.useSearch();
  const navigate = useNavigate({ from: "/auth/callback" });
  const [status, setStatus] = useState<"working" | "failed">(token ? "working" : "failed");
  const [message, setMessage] = useState<string>(
    error
      ? describeOAuthError(error)
      : token
        ? "Completing sign-in…"
        : "No sign-in token was returned by the server.",
  );
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!token) return;

    (async () => {
      try {
        setAccessToken(token);
        const user = await fetchMe();
        useFanecto.getState().setSessionUser(user);
        await navigate({ to: ROLE_HOME[user.role] });
      } catch (err) {
        setAccessToken(null);
        useFanecto.getState().signOut();
        setStatus("failed");
        setMessage(
          isApiError(err) && (err.kind === "unauthorized" || err.kind === "forbidden")
            ? "That sign-in session was rejected. Please try again."
            : "We couldn’t verify the sign-in. Please sign in with your password instead.",
        );
      }
    })();
  }, [token, navigate]);

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12">
      <Logo />
      <h1 className="mt-8 font-display text-3xl tracking-tight">
        {status === "working" ? "Signing you in…" : "Sign-in didn’t complete"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground" role="status">
        {message}
      </p>
      {status === "failed" ? (
        <div className="mt-6 flex flex-col gap-3">
          <Link to="/login" className="font-medium text-primary">
            Back to sign in
          </Link>
          <Link to="/register" className="font-medium text-primary">
            Create an account instead
          </Link>
        </div>
      ) : null}
    </div>
  );
}

function describeOAuthError(error: string): string {
  switch (error) {
    case "missing_configuration":
    case "not_configured":
      return "Google sign-in isn’t configured on this server yet. Sign in with email and password instead.";
    case "access_denied":
      return "Google sign-in was cancelled. You can sign in with your password instead.";
    case "state_mismatch":
      return "That sign-in link expired for safety. Please try again.";
    default:
      return "Google sign-in failed. Please sign in with your password instead.";
  }
}
