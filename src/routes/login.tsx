import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Logo } from "@/components/fanecto/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/fanecto/constants";
import { demoPersonas } from "@/lib/fanecto/data/users";
import { useFanecto } from "@/lib/fanecto/store";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const users = useFanecto((s) => s.users);
  const authenticateWithPassword = useFanecto((s) => s.authenticateWithPassword);
  const signIn = useFanecto((s) => s.signIn);
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function goHome(userId: string) {
    const user = useFanecto.getState().users.find((u) => u.id === userId);
    if (!user) return;
void navigate({ to: ROLE_HOME[user.role] });
  }

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto grid min-h-dvh max-w-5xl lg:grid-cols-2">
        <div className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1600585154340-0ef3d11aceac?auto=format&fit=crop&w=1400&q=80"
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
            Use the email and password from registration, or pick a seeded demo persona below (no password required for
            seed accounts).
          </p>
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (loading) return;
              setError("");
              setLoading(true);
              const res = authenticateWithPassword(email, password || " ");
              setLoading(false);
              if (!res.ok || !res.userId) {
                setError(res.error ?? "Sign in failed");
                return;
              }
              goHome(res.userId);
            }}
          >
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
                placeholder="Required for accounts you registered"
              />
            </div>
            {error ? (
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <div className="mt-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Demo personas
            </p>
            <ul className="mt-2 space-y-1">
              {demoPersonas.map((persona) => {
                const u = users.find((x) => x.id === persona.id);
                if (!u) return null;
                return (
                  <li key={persona.id}>
                    <button
                      type="button"
                      className="w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-secondary/60"
                      onClick={() => {
                        signIn(persona.id);
                        goHome(persona.id);
                      }}
                    >
                      <span className="font-medium">{u.displayName}</span>
                      <span className="text-muted-foreground"> · {ROLE_LABEL[u.role]}</span>
                      <span className="block text-xs text-muted-foreground">{u.email}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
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
