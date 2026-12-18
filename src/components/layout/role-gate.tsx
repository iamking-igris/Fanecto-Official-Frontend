import { useSessionReady } from "@/lib/auth/provider";
import { Loading } from "@/components/fanecto/loading";
import { Link } from "@tanstack/react-router";
import { AppShell } from "@/components/layout/app-shell";
import { PublicShell } from "@/components/layout/public-shell";
import { Button } from "@/components/ui/button";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
import type { Role } from "@/lib/fanecto/types";

export function RoleGate({
  allow,
  children,
}: {
  allow: Role[];
  children: React.ReactNode;
}) {
  const user = useCurrentFanectoUser();
  const ready = useSessionReady();
  if (!ready)
    return (
      <div className="mx-auto max-w-2xl p-6">
        <Loading />
      </div>
    );
  if (!user) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-lg px-4 py-20">
          <h1 className="font-display text-3xl">Sign in to continue</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This area is for a specific role. Sign in with your Fanecto account
            to open it.
          </p>
          <Button asChild className="mt-6">
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </PublicShell>
    );
  }
  if (!allow.includes(user.role)) {
    return (
      <AppShell role={user.role}>
        <h1 className="font-display text-3xl">This page isn’t for this role</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You’re signed in as {user.displayName}, whose account doesn’t have
          access to this workspace.
        </p>
      </AppShell>
    );
  }
  return <AppShell role={user.role}>{children}</AppShell>;
}
