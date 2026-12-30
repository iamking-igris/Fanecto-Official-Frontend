import { Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/fanecto/page-header";
import { Button } from "@/components/ui/button";
import { VerificationPill } from "@/components/fanecto/status-pill";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
export function VerificationPanel() {
  const user = useCurrentFanectoUser();
  if (!user) return null;
  return <div className="mx-auto max-w-lg space-y-5">
    <PageHeader title="Trust & verification" description="Complete your identity and property authority checks in one place." />
    <div className="space-y-4 rounded-2xl border bg-card p-5">
      <VerificationPill status={user.verificationStatus} />
      <p className="text-sm text-muted-foreground">Submit private evidence, track decisions, and respond to requests for more information. Fanecto Verified is awarded separately.</p>
      <Button asChild><Link to="/settings/verification">Open verification centre</Link></Button>
    </div>
  </div>;
}
