import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { AuthLayout } from "@/components/fanecto/auth-layout";
import { GoogleAuthButton, AuthDivider } from "@/components/fanecto/google-auth-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { endpointStatus, isApiError } from "@/api";
import { register } from "@/api/services/auth";
import { ROLE_HOME } from "@/lib/fanecto/constants";
import { useFanecto } from "@/lib/fanecto/store";
import { usePlatformConfig } from "@/lib/fanecto/use-platform-config";
import {
  isRegistrationRoleVisible,
  registrationRoles,
  type RegistrationRole,
} from "@/lib/fanecto/registration-visibility";

const searchSchema = z.object({
  role: z
    .enum(["student", "seeker", "landlord", "agent", "inspector"])
    .optional(),
});

export const Route = createFileRoute("/register")({
  component: RegisterPage,
  validateSearch: searchSchema,
});

/**
 * Registration page — wired to FastAPI (`POST /api/v1/auth/register`, agreed).
 *
 * Accounts are created by the backend; the browser never stores the password
 * and never fabricates a session. `admin` is not an offered role — the server
 * rejects it independently (422), so a self-granted privileged role is
 * impossible from this form.
 */
const registrationReady = endpointStatus("auth.register") === "agreed";

function RegisterPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/register" });
  const config = usePlatformConfig();
  const roles = registrationRoles(config.seekerSignupsEnabled);
  const [requestedRole, setRole] = useState<RegistrationRole>(search.role ?? "student");
  // Preserve a direct seeker link while the configuration is loading. If the
  // role is off, no role is selected until the user explicitly chooses another.
  const role = isRegistrationRoleVisible(requestedRole, config.seekerSignupsEnabled)
    ? requestedRole : undefined;
  const roleVisible = role !== undefined;
  const unavailableRole = requestedRole === "seeker" && !roleVisible;
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const signupsOpen = config.signupsEnabled;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!registrationReady || submitting || !signupsOpen || !role || !roleVisible) return;
    setFormError(null);
    setSubmitting(true);
    try {
      const user = await register({
        email,
        password,
        firstName,
        lastName,
        phone: phone || undefined,
        role,
      });
      useFanecto.getState().setSessionUser(user);
      toast.success("Account created — welcome to Fanecto");
      await navigate({ to: ROLE_HOME[user.role] });
    } catch (err) {
      if (isApiError(err)) {
        if (err.kind === "conflict")
          setFormError("An account with this email already exists.");
        else if (err.kind === "validation")
          setFormError(
            err.fieldErrors[0]?.message ??
              "Please check the highlighted fields and try again.",
          );
        else if (err.kind === "not_configured")
          setFormError("Registration isn’t connected to the backend yet.");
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
      <h1 className="mt-8 font-display text-3xl tracking-tight">
        Create an account
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Choose how you’ll use Fanecto.
      </p>
      {!signupsOpen ? (
        <p className="mt-4 rounded-xl border border-border bg-secondary/50 px-3 py-2 text-sm">
          New sign-ups are paused. Existing accounts can still sign in.
        </p>
      ) : null}
      {unavailableRole && !roleVisible && (
        <p role="status" className="mt-4 rounded-xl border border-border bg-secondary/50 px-3 py-2 text-sm">
          Apartment seeker registration is not open yet. Choose an available account type if it matches how you will use Fanecto.
        </p>
      )}
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <div>
          <span id="roles" className="text-sm font-medium">
            Account type
          </span>
          <div
            role="radiogroup"
            aria-labelledby="roles"
            className="mt-2 grid gap-2 min-[440px]:grid-cols-2"
          >
            {roles.map((r) => (
              <label
                key={r.value}
                className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                  role === r.value
                    ? "border-primary bg-primary/5"
                    : "border-border"
                } ${registrationReady ? "cursor-pointer" : "opacity-90"}`}
              >
                <input
                  type="radio"
                  name="role"
                  className="mt-1 accent-primary"
                  checked={role === r.value}
                  onChange={() => setRole(r.value)}
                  disabled={!registrationReady || submitting || !signupsOpen}
                />
                <span>
                  <span className="font-medium">{r.label}</span>
                  <span className="block text-xs text-muted-foreground">
                    {r.hint}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <GoogleAuthButton intent="register" role={role} disabled={submitting || !signupsOpen || !roleVisible} />
          <AuthDivider label="or sign up with email" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="fn">First name</Label>
            <Input
              id="fn"
              maxLength={100}
              autoComplete="given-name"
              className="mt-1.5"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              disabled={!registrationReady || submitting}
            />
          </div>
          <div>
            <Label htmlFor="ln">Last name</Label>
            <Input
              id="ln"
              maxLength={100}
              autoComplete="family-name"
              className="mt-1.5"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              disabled={!registrationReady || submitting}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            className="mt-1.5"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            disabled={!registrationReady || submitting}
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            type="tel"
            className="mt-1.5"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            autoComplete="tel"
            disabled={!registrationReady || submitting}
          />
        </div>
        <div>
          <Label htmlFor="pw">Password</Label>
          <div className="relative mt-1.5">
            <Input
              id="pw"
              className="pr-16"
              maxLength={128}
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
              disabled={!registrationReady || submitting}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 px-3 text-sm font-medium text-primary"
              onClick={() => setShowPw((v) => !v)}
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            At least 6 characters.
          </p>
        </div>
        {formError ? (
          <p
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            role="alert"
          >
            {formError}
          </p>
        ) : null}
        <Button
          type="submit"
          className="w-full"
          disabled={!registrationReady || submitting || !signupsOpen || !roleVisible}
        >
          {submitting ? "Creating account…" : "Create account"}
        </Button>
        {registrationReady ? null : (
          <p
            className="rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground"
            role="status"
          >
            <span className="font-medium text-foreground">
              Registration pending backend connection.
            </span>{" "}
            Accounts are created by the backend, so this form stays disabled
            until the registration contract is agreed and implemented.
          </p>
        )}
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-primary">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
