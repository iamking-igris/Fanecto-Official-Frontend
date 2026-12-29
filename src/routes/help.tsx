import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { PublicShell } from "@/components/layout/public-shell";
import { ReplayTour } from "@/components/layout/dashboard-tour";
import { JourneyGuideReference } from "@/components/fanecto/journey-guide";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";
import { formatPlatformFeeLabel } from "@/lib/fanecto/platform-config";
import { usePlatformConfig } from "@/lib/fanecto/use-platform-config";

export const Route = createFileRoute("/help")({ component: HelpPage });

const TOPICS = [
  { title: "Finding a home", body: "Use search and filters on Homes. Open a listing to see trust signals, request an inspection, then decide whether to pay rent through Fanecto." },
  { title: "Inspections", body: "Choose an inspector and chat about timing and cost. The inspector sends a payment request; you pay only after you accept it. Payment doesn't give the inspector property access: the landlord or agent must still approve the visit. After the visit, read the report. Inspection is about condition — not legal title." },
  { title: "Roommates", body: "Posting and sending a request are free. Once the listing owner approves, the connecting user pays the ₦3,000 connection fee. Chat opens after payment is confirmed. No roommate reviews." },
  { title: "Payments & fees", body: "Students pay rent plus 5% and any refundable caution fee. The platform fee does not apply to the caution fee. Inspections cost the inspector’s quoted fee. Fanecto deducts 20% from the inspector’s payout. Roommate connection: ₦3,000." },
  { title: "Verification", body: "Landlords, agents and inspectors submit identity evidence for review. Status can be pending, approved or rejected with a reason." },
  { title: "Account issues", body: "Use Settings when signed in. For suspension or access problems, contact support with your account email." },
];

function HelpPage() {
  const user = useCurrentFanectoUser();
  const fee = formatPlatformFeeLabel(usePlatformConfig().platformFeePct);
  const [q, setQ] = useState("");
  const [sent, setSent] = useState(false);
  const topics = TOPICS.map((topic) =>
    topic.title === "Payments & fees"
      ? {
          ...topic,
          body: `Students pay rent plus ${fee} and any refundable caution fee. The platform fee does not apply to the caution fee. Inspections cost the inspector’s quoted fee. Fanecto deducts 20% from the inspector’s payout. Roommate connection: ₦3,000.`,
        }
      : topic,
  );
  const filtered = topics.filter(
    (t) => !q || `${t.title} ${t.body}`.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Help & support</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">How can we help?</h1>
        {user && (
          <div className="mt-6 space-y-2">
            <JourneyGuideReference role={user.role} />
            <ReplayTour />
          </div>
        )}
        <Input
          className="mt-6"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search help topics…"
        />
        <div className="mt-8 space-y-3">
          {filtered.map((t) => (
            <div key={t.title} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <h2 className="font-semibold">{t.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.body}</p>
            </div>
          ))}
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">No topics match. Try another search or contact us below.</p>
          ) : null}
        </div>

        <div className="mt-12 rounded-3xl border border-border bg-secondary/40 p-6">
          <h2 className="font-display text-xl font-medium">Contact support</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {user
              ? `Signed in as ${user.displayName}. We’ll attach your role to the request.`
              : "Sign in for faster account-linked support, or send a message as a guest."}
          </p>
          {sent ? (
            <p className="mt-4 text-sm font-medium text-success">Request submitted. We’ll follow up by email.</p>
          ) : (
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
                toast.success("Support request submitted.");
              }}
            >
              {!user ? (
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" required className="mt-1.5" />
                </div>
              ) : null}
              <div>
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" required className="mt-1.5" placeholder="Brief summary" />
              </div>
              <div>
                <Label htmlFor="details">Details</Label>
                <Textarea id="details" required className="mt-1.5" rows={4} />
              </div>
              <Button type="submit">Submit request</Button>
            </form>
          )}
        </div>

        {user ? (
          <p className="mt-6 text-sm">
            <Link to="/disputes" className="text-primary hover:underline">
              My disputes & reports
            </Link>
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <Link to="/faq" className="text-primary hover:underline">FAQ</Link>
          <Link to="/contact" className="text-primary hover:underline">Contact</Link>
          <Link to="/terms" className="text-primary hover:underline">Terms</Link>
          <Link to="/privacy" className="text-primary hover:underline">Privacy</Link>
        </div>
      </div>
    </PublicShell>
  );
}
