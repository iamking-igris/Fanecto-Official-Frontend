import { PayoutSettings } from "@/components/fanecto/payout-settings";
import { ReplayTour } from "@/components/layout/dashboard-tour";
import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import { verificationPath, requiresManualVerification } from "@/api/services/trust";
import { SettingsLink } from "@/components/fanecto/settings-ui";

import { ROLE_LABEL } from "@/lib/fanecto/constants";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

export const Route = createFileRoute("/settings/")({
  component: SettingsHome,
});

function SettingsHome() {
  const user = useCurrentFanectoUser();
  if (!user) return null;

  const isStudent = user.role === "student" || user.role === "seeker";

  return (
    <div className="space-y-6">
      <PageHeader
        kicker={ROLE_LABEL[user.role]}
        title="Settings"
        description="Manage your account, alerts and sign-in settings."
      />
      <h2 className="text-sm font-semibold">Account preferences</h2>
      <nav className="overflow-hidden rounded-2xl border border-border bg-card">
        <SettingsLink
          to="/settings/account"
          title="Account"
          hint="Sign-in email and phone number"
        />
        <SettingsLink
          to="/settings/notifications"
          title="Notifications"
          hint="Alert preferences on this device"
        />
        <SettingsLink
          to="/settings/security"
          title="Security"
          hint="Manage your session"
        />
      </nav>
      {["landlord","agent","inspector"].includes(user.role) && (
        <details className="rounded-2xl border bg-card p-4">
          <summary className="cursor-pointer font-medium">Bank account &amp; payouts</summary>
          <div className="mt-4"><PayoutSettings /></div>
        </details>
      )}
      <h2 className="text-sm font-semibold">Resources and tools</h2>
      <nav className="overflow-hidden rounded-2xl border border-border bg-card">
        {requiresManualVerification(user.role) && <SettingsLink
          to={verificationPath(user.role)}
          title="Trust & verification"
          hint="Identity review and property authority"
        />}
        {user.role === "inspector" && <SettingsLink
          to="/inspector/availability"
          title="Availability"
          hint="Working hours and service areas"
        />}
        {isStudent ? (
          <SettingsLink
            to="/support"
            title="Help & support"
            hint="Articles and support requests"
          />
        ) : (
          <SettingsLink to="/help" title="Help" hint="How Fanecto works" />
        )}
        <SettingsLink
          to="/disputes"
          title="My disputes & reports"
          hint="Track cases you opened with Fanecto"
        />
        <SettingsLink
          to="/settings/legal"
          title="Legal & privacy"
          hint="Terms and privacy"
        />
      </nav>
      <ReplayTour />
    </div>
  );
}
