import { createFileRoute, Navigate } from "@tanstack/react-router";
import { VerificationPanel } from "@/components/fanecto/verification-panel";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
import { verificationPath } from "@/api/services/trust";

export const Route = createFileRoute("/settings/verification")({ component: SettingsVerification });

function SettingsVerification() {
  const user = useCurrentFanectoUser();
  if (!user) return null;
  const destination = verificationPath(user.role);
  // Old links and notifications continue to work, but providers always land
  // in their actual Verification navigation tab, not a second settings form.
  if (destination !== "/settings/verification") return <Navigate to={destination} replace />;
  return <VerificationPanel settingsBack />;
}
