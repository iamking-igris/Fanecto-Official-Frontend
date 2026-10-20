import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import { SettingsLink } from "@/components/fanecto/settings-ui";
import { Button } from "@/components/ui/button";
import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { identityStatus } from "@/lib/fanecto/inspector-onboarding";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/")({
  component: SettingsHome,
});

function SettingsHome() {
  const user = useCurrentFanectoUser();
  if (!user) return null;

  const isStudent = user.role === "student" || user.role === "seeker";
  const profileTo = isStudent
    ? "/profile"
    : user.role === "landlord"
      ? "/landlord/profile"
      : user.role === "agent"
        ? "/agent/profile"
        : user.role === "inspector"
          ? "/inspector/profile"
          : "/profile";

  const identity =
    user.role === "inspector"
      ? identityStatus(user).replace(/_/g, " ")
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        kicker={ROLE_LABEL[user.role]}
        title="Settings"
        description="Each area has its own page. Open one, change it, then come back here."
      />

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
        <img
          src={user.avatar}
          alt=""
          className="size-14 shrink-0 rounded-full object-cover ring-1 ring-border"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-medium tracking-tight">{user.displayName}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <p className="mt-0.5 text-xs capitalize text-muted-foreground">{ROLE_LABEL[user.role]}</p>
        </div>
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link to={profileTo as never}>Profile</Link>
        </Button>
      </div>

      <nav className="overflow-hidden rounded-2xl border border-border bg-card">
        <SettingsLink to="/settings/account" title="Account" hint="Email, phone and location" />
        <SettingsLink to="/settings/notifications" title="Notifications" hint="Email and in-app alerts" />
        <SettingsLink to="/settings/security" title="Security" hint="Password, sign out and account actions" />
        {user.role === "inspector" ? (
          <>
            <SettingsLink
              to="/settings/verification"
              title="Identity verification"
              hint={identity ? `Status: ${identity}` : "Submit documents for review"}
            />
            <SettingsLink to="/inspector/profile" title="Professional profile" hint="Bio, photo and public fee range" />
            <SettingsLink to="/inspector/availability" title="Availability" hint="Working hours and service areas" />
            <SettingsLink to="/inspector/payouts" title="Payout account" hint="Bank details for eligible earnings" />
          </>
        ) : null}
        {isStudent ? (
          <SettingsLink to="/support" title="Help & support" hint="Articles and support requests" />
        ) : (
          <SettingsLink to="/help" title="Help" hint="How Fanecto works" />
        )}
        <SettingsLink to="/settings/legal" title="Legal & privacy" hint="Terms and privacy" />
      </nav>
    </div>
  );
}
