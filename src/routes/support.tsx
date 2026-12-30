import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { RoleGate } from "@/components/layout/role-gate";
import { JourneyGuideReference } from "@/components/fanecto/journey-guide";
import { ReplayTour } from "@/components/layout/dashboard-tour";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { formatPlatformFeeLabel } from "@/lib/fanecto/platform-config";
import { usePlatformConfig } from "@/lib/fanecto/use-platform-config";

export const Route = createFileRoute("/support")({ component: SupportRoute });

const ARTICLES = [
  {
    id: "a-rent-fee",
    category: "Payments",
    title: "What do I pay for rent?",
    body: "You pay rent plus 5% and any refundable caution fee. The caution fee is not subject to the platform fee.",
  },
  {
    id: "a-inspection",
    category: "Inspections",
    title: "Booking and paying for an inspection",
    body: "Choose an inspector and chat about timing and cost. The inspector sends a payment request; you pay only after you accept it. Payment doesn't give the inspector property access: the landlord or agent must still approve the visit.",
  },
  {
    id: "a-roommate",
    category: "Roommates",
    title: "Roommate posts and the ₦3,000 connection fee",
    body: "Creating a roommate post and sending a request are free. Once the listing owner approves, the connecting user pays ₦3,000. Chat opens after payment is confirmed. There are no public roommate reviews.",
  },
  {
    id: "a-messages",
    category: "Messages",
    title: "Keeping rental chats on Fanecto",
    body: "For rentals, keep payment on Fanecto so both sides keep a payment record. Mentioning WhatsApp is not automatically a violation, but moving a Fanecto rental payment off-platform can trigger review.",
  },
  {
    id: "a-verify",
    category: "Account",
    title: "Identity verification vs Fanecto Verified",
    body: "Landlords, agents and inspectors complete manual identity checks; students and apartment seekers do not need to submit identity documents. Fanecto Verified is a separate badge awarded after review, not an automatic identity check or proof of legal ownership.",
  },
  {
    id: "a-report",
    category: "Payments",
    title: "Reporting a payment issue",
    body: "Use this Help page or Payments to describe the problem and include a transaction reference if you have one. Your request is sent to the Fanecto support team.",
  },
] as const;

const CATEGORIES = ["All", "Payments", "Inspections", "Roommates", "Messages", "Account"] as const;

function SupportRoute() {
  return (
    <RoleGate allow={["student", "seeker", "landlord", "agent", "inspector"]}>
      <SupportPage />
    </RoleGate>
  );
}

function SupportPage() {
  const user = useCurrentFanectoUser();
  const fee = formatPlatformFeeLabel(usePlatformConfig().platformFeePct);
  const tickets = useFanecto((s) => s.supportTickets.filter((t) => t.userId === user?.id));
  const submit = useFanecto((s) => s.submitSupportTicket);
  const loadTickets = useFanecto((s) => s.loadTickets);
  useEffect(() => { if (user?.id) void loadTickets({ force: true }); }, [user?.id, loadTickets]);

  const [q, setQ] = useState("");
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const [category, setCategory] = useState("Payments");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [relatedRef, setRelatedRef] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    return ARTICLES.map((article) =>
      article.id === "a-rent-fee"
        ? {
            ...article,
            body: `You pay rent plus ${fee} and any refundable caution fee. The caution fee is not subject to the platform fee.`,
          }
        : article,
    ).filter((a) => {
      if (cat !== "All" && a.category !== cat) return false;
      if (!q.trim()) return true;
      const hay = `${a.title} ${a.body} ${a.category}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [q, cat]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!subject.trim()) next.subject = "Subject is required";
    if (!description.trim()) next.description = "Description is required";
    if (description.trim().length > 0 && description.trim().length < 20) {
      next.description = "Please add a bit more detail (at least 20 characters)";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    const res = await submit({
      category,
      subject,
      description,
      relatedRef: relatedRef || undefined,
    });
    if (!res.ok) {
      toast.error(res.error ?? "Could not submit");
      return;
    }
    toast.success(`Request submitted · ${res.id}`);
    setSubject("");
    setDescription("");
    setRelatedRef("");
    setErrors({});
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        kicker="Support"
        title="Help & Support"
        description="Answers for payments, inspections, roommates and your account. Submit a request below — tickets are sent to Fanecto support."
      />
      <div className="space-y-2">
        <JourneyGuideReference role={user?.role} />
        <ReplayTour />
      </div>
      <p className="text-sm">
        <Link to="/disputes" className="text-primary hover:underline">
          My disputes & reports
        </Link>
      </p>

      <section className="space-y-3">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search help articles…"
          className="max-w-md"
        />
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                cat === c ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="No matching articles" body="Try another search or category." />
        ) : (
          <ul className="space-y-2">
            {filtered.map((a) => (
              <li key={a.id} className="rounded-2xl border border-border bg-card">
                <button
                  type="button"
                  className="w-full px-4 py-3 text-left"
                  onClick={() => setOpenId(openId === a.id ? null : a.id)}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {a.category}
                  </p>
                  <p className="font-medium">{a.title}</p>
                </button>
                {openId === a.id ? (
                  <p className="border-t border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground">
                    {a.body}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <div>
          <h2 className="font-display text-lg font-medium">Submit a request</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Do not include passwords, card numbers, bank PINs or National ID numbers. Tickets are sent
            to Fanecto support.
          </p>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="cat">Category</Label>
            <select
              id="cat"
              className="mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.filter((c) => c !== "All").map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input
              id="subject"
              className="mt-1.5"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            {errors.subject ? <p className="mt-1 text-xs text-destructive">{errors.subject}</p> : null}
          </div>
          <div>
            <Label htmlFor="desc">Description</Label>
            <Textarea
              id="desc"
              className="mt-1.5 min-h-28"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened and what you expected…"
            />
            {errors.description ? (
              <p className="mt-1 text-xs text-destructive">{errors.description}</p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="ref">Related reference (optional)</Label>
            <Input
              id="ref"
              className="mt-1.5"
              value={relatedRef}
              onChange={(e) => setRelatedRef(e.target.value)}
              placeholder="e.g. FCT-INS-88421"
            />
          </div>
          <Button type="submit">Submit request</Button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-medium">My requests</h2>
        {tickets.length === 0 ? (
          <p className="text-sm text-muted-foreground">You have not submitted any requests yet.</p>
        ) : (
          <ul className="space-y-2">
            {tickets.map((t) => (
              <li key={t.id} id={`ticket-${t.id}`} className="scroll-mt-24 rounded-xl border border-border bg-card px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">{t.subject}</p>
                  <span className="text-xs capitalize text-muted-foreground">{t.status.replace("_", " ")}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {t.id} · {t.category} · {formatDateTime(t.createdAt)}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{t.description}</p>
                {t.relatedRef ? (
                  <p className="mt-1 text-xs text-muted-foreground">Ref: {t.relatedRef}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
