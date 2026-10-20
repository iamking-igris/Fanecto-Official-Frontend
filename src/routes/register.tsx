import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Logo } from "@/components/fanecto/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/fanecto/constants";
import type { Role } from "@/lib/fanecto/types";
import { useFanecto } from "@/lib/fanecto/store";

const searchSchema = z.object({
  role: z.enum(["student", "seeker", "landlord", "agent", "inspector"]).optional(),
});

export const Route = createFileRoute("/register")({
  component: RegisterPage,
  validateSearch: searchSchema,
});

const roles: { value: Role; label: string; hint: string }[] = [
  { value: "student", label: "Student", hint: "Find housing near campus, inspect, pay rent, find roommates" },
  { value: "seeker", label: "Apartment seeker", hint: "Find homes outside student housing" },
  { value: "landlord", label: "Landlord", hint: "List units, manage availability, receive settlements" },
  { value: "agent", label: "Agent", hint: "List authorised properties, manage leads & agreements" },
  { value: "inspector", label: "Inspector", hint: "Accept inspection jobs and submit reports" },
];

function RegisterPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const registerAccount = useFanecto((s) => s.registerAccount);
  const [role, setRole] = useState<Role>(search.role ?? "student");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12">
      <Logo />
      <h1 className="mt-8 font-display text-3xl tracking-tight">Create an account</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Create a new mock Fanecto account. This is demo authentication only — not production security.
      </p>
      <form
        className="mt-6 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (loading) return;
          setLoading(true);
          const res = registerAccount({
            role,
            firstName,
            lastName,
            email,
            phone,
            password,
          });
          setLoading(false);
          if (!res.ok) {
            setError(res.error ?? "Could not create account");
            toast.error(res.error ?? "Could not create account");
            return;
          }
          toast.success(`Welcome, ${firstName.trim()} — ${ROLE_LABEL[role]}`);
          if (role === "inspector") {
            void navigate({ to: "/inspector/dashboard" });
          } else {
            void navigate({ to: ROLE_HOME[role] });
          }
        }}
      >
        <div>
          <Label>I am a…</Label>
          <div className="mt-2 space-y-2">
            {roles.map((r) => (
              <label
                key={r.value}
                className={`flex cursor-pointer gap-3 rounded-xl border px-3 py-2.5 text-sm ${
                  role === r.value ? "border-primary bg-primary/5" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  className="mt-1"
                  checked={role === r.value}
                  onChange={() => setRole(r.value)}
                />
                <span>
                  <span className="font-medium">{r.label}</span>
                  <span className="block text-xs text-muted-foreground">{r.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="fn">First name</Label>
            <Input id="fn" className="mt-1.5" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="ln">Last name</Label>
            <Input id="ln" className="mt-1.5" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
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
          />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" className="mt-1.5" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="pw">Password (demo)</Label>
          <div className="relative mt-1.5">
            <Input
              id="pw"
              type={showPw ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
              onClick={() => setShowPw((v) => !v)}
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">At least 6 characters. Stored only as a demo fingerprint.</p>
        </div>
        {error ? (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Creating…" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-primary">
          Sign in
        </Link>
      </p>
      {import.meta.env.DEV ? (
        <p className="mt-4 text-center text-xs text-muted-foreground">
          <Link
            to="/register"
            search={{ role: "inspector" }}
            className="underline"
            onClick={() => setRole("inspector")}
          >
            Preview fresh inspector onboarding
          </Link>
        </p>
      ) : null}
    </div>
  );
}
