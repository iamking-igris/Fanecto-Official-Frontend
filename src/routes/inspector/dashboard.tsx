import { usePaymentConfig } from "@/components/fanecto/payment-pending";
import { useSandboxAccount } from "@/components/fanecto/payout-settings";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { ReplayTour } from "@/components/layout/dashboard-tour";
import { InspectionPill } from "@/components/fanecto/status-pill";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatNaira, formatPlace, listingCoverUrl } from "@/lib/fanecto/format";
import {
  selectInspectorEarnings,
  sumInspectorShare,
} from "@/lib/fanecto/inspection-earnings";
import {
  availabilityOpen,
  getInspectorOnboarding,
  identityStatus,
} from "@/lib/fanecto/inspector-onboarding";
import { resolveAvailability } from "@/lib/fanecto/inspector-availability";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inspector/dashboard")({
  component: () => (
    <RoleGate allow={["inspector"]}>
      <View />
    </RoleGate>
  ),
});

function View() {
  const user = useCurrentFanectoUser();
  const properties = useFanecto((s) => s.properties);
  const users = useFanecto((s) => s.users);
  const allInspections = useFanecto((s) => s.inspections);
  const inspections = useMemo(() => allInspections.filter((i) => i.inspectorId === user?.id), [allInspections, user?.id]);
  const quotes = useFanecto((s) => s.inspectionQuotes);
  const hasPayout = useSandboxAccount();
  useEffect(() => {
    const s = useFanecto.getState();
    void s.loadPayments({ force: true });
    void s.loadInspections({ force: true });
  }, [user?.id]);
  const dismissGuide = useFanecto((s) => s.dismissOnboardingGuide);
  const newInquiries = inspections.filter((i) => {
    if (i.status !== "requested") return false;
    return !quotes.some(
      (q) =>
        q.inspectionId === i.id &&
        q.status !== "superseded" &&
        q.status !== "cancelled",
    );
  });
  const legacyNew = inspections.filter((i) =>
    ["awaiting_confirmation", "paid"].includes(i.status),
  );
  const newRequests = [...newInquiries, ...legacyNew];

  const quoteAwaiting = inspections.filter((i) =>
    quotes.some(
      (q) => q.inspectionId === i.id && q.status === "awaiting_student",
    ),
  );
  const awaitingPayment = inspections.filter(
    (i) =>
      i.status === "payment_pending" ||
      quotes.some((q) => q.inspectionId === i.id && q.status === "accepted"),
  );
  const awaitingAuth = inspections.filter(
    (i) => i.status === "awaiting_property_authorization",
  );
  const upcoming = inspections.filter((i) =>
    ["confirmed", "scheduled", "in_progress"].includes(i.status),
  );
  const reportsDue = inspections.filter(
    (i) =>
      ["in_progress", "confirmed", "scheduled"].includes(i.status) &&
      i.propertyAuthorizationStatus === "approved" &&
      i.reportStatus !== "ready",
  );

  const includeTests = usePaymentConfig()?.include_test_history === true;
  const payments = useFanecto((s) => s.payments);
  const payouts = useFanecto((s) => s.payouts);
  const money = useMemo(() => {
    if (!user) return { eligible: 0, pending: 0, paid: 0 };
    const rows = selectInspectorEarnings(
      {
        inspections, payments, inspectionQuotes: quotes, payouts, properties,
      },
      user.id,
    );
    return {
      eligible: sumInspectorShare(rows.filter(r => includeTests || !r.test), ["eligible"]),
      pending: sumInspectorShare(rows.filter(r => includeTests || !r.test), ["pending"]),
      paid: sumInspectorShare(rows.filter(r => includeTests || !r.test), ["paid"]),
    };
  }, [user?.id, inspections, payments, quotes, payouts, properties, includeTests]);

  const onboarding = user
    ? getInspectorOnboarding(user, hasPayout ? [{userId:user.id,status:"verified"}] : [], true)
    : null;
  const avail = user ? resolveAvailability(user) : null;
  const openAvail = user ? availabilityOpen(user) : false;
  const idStatus = user ? identityStatus(user) : "not_started";


  const nextAction = useMemo(() => {
    if (!user || !onboarding) return null;
    const next = onboarding.steps.find(
      (s) =>
        s.required &&
        s.status !== "complete" &&
        s.status !== "approved" &&
        s.status !== "submitted",
    );
    if (next) return { label: next.label, href: next.href };
    if (idStatus === "submitted") {
      return { label: "Identity under review", href: "/settings/verification" };
    }
    if (openAvail)
      return {
        label: "View inspection requests",
        href: "/inspector/inspections",
      };
    return {
      label: "Open availability when ready",
      href: "/inspector/availability",
    };
  }, [user, onboarding, idStatus, openAvail]);

  if (!user) return null;

  const showBigOnboarding = onboarding?.showCard && !onboarding.complete;

  return (
    <div className="space-y-8 pb-12">
      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-border)]">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex min-w-0 items-start gap-4">
            <img
              src={user.avatar}
              alt=""
              className="size-14 shrink-0 rounded-full object-cover ring-2 ring-primary/15 sm:size-16"
            />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Inspector workspace
              </p>
              <h1 className="mt-1 font-display text-2xl font-medium tracking-tight sm:text-3xl">
                Hello, {user.firstName}.
              </h1>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                Manage inspection requests, send formal quotes, submit reports,
                and track when your inspection earnings becomes eligible — after the
                report, not before.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <StatusChip
                  icon={<ShieldCheck className="size-3.5" />}
                  label={
                    idStatus === "approved"
                      ? "Identity approved"
                      : idStatus === "submitted"
                        ? "Identity under review"
                        : "Identity not started"
                  }
                  tone={
                    idStatus === "approved"
                      ? "good"
                      : idStatus === "submitted"
                        ? "warn"
                        : "muted"
                  }
                />
                <StatusChip
                  icon={<CalendarClock className="size-3.5" />}
                  label={
                    openAvail
                      ? "Open for requests"
                      : avail?.status === "paused"
                        ? "Availability paused"
                        : "Availability not open"
                  }
                  tone={openAvail ? "good" : "muted"}
                />
                <StatusChip
                  icon={<Wallet className="size-3.5" />}
                  label={
                    hasPayout ? "Payout account on file" : "No payout account"
                  }
                  tone={hasPayout ? "good" : "warn"}
                />
              </div>
            </div>
          </div>
          {nextAction ? (
            <Button asChild className="shrink-0">
              <Link to={nextAction.href as never}>{nextAction.label}</Link>
            </Button>
          ) : null}
        </div>
      </section>

      {/* Welcome for brand-new */}
      {!user.welcomeSeen ? (
        <Card className="space-y-4 border-primary/25 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
              Welcome
            </p>
            <h2 className="mt-1 font-display text-2xl font-medium">
              Welcome to Fanecto
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Complete identity, profile, availability and payout setup so you
              can receive inspection work with confidence.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => useFanecto.getState().markWelcomeSeen()}>
              Start setup
            </Button>
            <Button
              variant="outline"
              onClick={() => useFanecto.getState().markWelcomeSeen()}
            >
              Continue to dashboard
            </Button>
          </div>
        </Card>
      ) : null}

      {/* Onboarding */}
      {user.welcomeSeen && showBigOnboarding && onboarding ? (
        <section className="rounded-2xl border border-primary/20 bg-gradient-to-br from-card to-primary/[0.04] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                Setup
              </p>
              <h2 className="mt-1 font-display text-xl font-medium sm:text-2xl">
                Get ready for inspections
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Progress uses saved data only — visiting a page does not
                complete a step.
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl tabular-nums text-primary">
                {onboarding.progress}%
              </p>
              <p className="text-xs text-muted-foreground">required setup</p>
            </div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${onboarding.progress}%` }}
            />
          </div>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {onboarding.steps
              .filter((s) => s.id !== "tour")
              .map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-card/80 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{s.label}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {s.status.replace(/_/g, " ")}
                      {!s.required ? " · optional" : ""}
                    </p>
                  </div>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                  >
                    <Link to={s.href as never}>
                      {s.status === "complete" || s.status === "approved"
                        ? "View"
                        : "Continue"}
                    </Link>
                  </Button>
                </li>
              ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <ReplayTour />
            <Button size="sm" variant="ghost" onClick={() => dismissGuide()}>
              Dismiss for now
            </Button>
          </div>
        </section>
      ) : user.welcomeSeen && onboarding?.complete ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 px-4 py-3 text-sm">
          <p className="flex items-center gap-2 font-medium text-emerald-950">
            <CheckCircle2 className="size-4 text-emerald-700" />
            Your inspector profile is set up
            {idStatus === "submitted" ? " · identity still under review" : ""}
          </p>
          <ReplayTour />
        </div>
      ) : null}

      {/* Stats — compact for empty new accounts */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <MiniStat
          label="New inquiries"
          value={newRequests.length}
          href="/inspector/inspections"
        />
        <MiniStat
          label="Quotes out"
          value={quoteAwaiting.length}
          href="/inspector/inspections"
        />
        <MiniStat
          label="Awaiting pay"
          value={awaitingPayment.length}
          href="/inspector/inspections"
        />
        <MiniStat
          label="Awaiting access"
          value={awaitingAuth.length}
          href="/inspector/inspections"
        />
        <MiniStat
          label="Upcoming"
          value={upcoming.length}
          href="/inspector/inspections"
        />
        <MiniStat
          label="Reports due"
          value={reportsDue.length}
          href="/inspector/inspections"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Work column */}
        <div className="space-y-6 lg:col-span-3">
          <WorkSection
            title="New inquiries"
            empty="No new inquiries. When a student starts an inspection conversation, it shows up here."
            action={
              <Link
                to="/inspector/inspections"
                className="text-sm font-medium text-primary"
              >
                All jobs
              </Link>
            }
          >
            {newRequests.slice(0, 4).map((i) => {
              const p = properties.find((x) => x.id === i.propertyId);
              const client = users.find((u) => u.id === i.seekerId);
              return (
                <WorkRow
                  key={i.id}
                  title={p?.title ?? "Property"}
                  meta={`${formatPlace(p?.area, p?.city) ? `${formatPlace(p?.area, p?.city)} · ` : ""}${client?.displayName ?? "Client"}`}
                  status={<InspectionPill status={i.status} />}
                  href={`/inspector/inspections/${i.id}`}
                  image={p ? listingCoverUrl(p) : undefined}
                />
              );
            })}
          </WorkSection>

          <WorkSection
            title="Upcoming inspections"
            empty="No confirmed visits yet. Access approval and payment must complete before a visit is confirmed."
          >
            {upcoming.slice(0, 4).map((i) => {
              const p = properties.find((x) => x.id === i.propertyId);
              return (
                <WorkRow
                  key={i.id}
                  title={p?.title ?? "Property"}
                  meta={
                    i.scheduledAt
                      ? formatDateTime(i.scheduledAt)
                      : "Schedule pending"
                  }
                  status={<InspectionPill status={i.status} />}
                  href={`/inspector/inspections/${i.id}`}
                  image={p ? listingCoverUrl(p) : undefined}
                />
              );
            })}
          </WorkSection>

          <WorkSection
            title="Reports due"
            empty="No reports waiting. Submit the shared report after the visit — that unlocks payout eligibility."
          >
            {reportsDue.slice(0, 3).map((i) => {
              const p = properties.find((x) => x.id === i.propertyId);
              return (
                <WorkRow
                  key={i.id}
                  title={p?.title ?? "Property"}
                  meta="Access approved · report required"
                  status={<InspectionPill status={i.status} />}
                  href={`/inspector/inspections/${i.id}`}
                  image={p ? listingCoverUrl(p) : undefined}
                />
              );
            })}
          </WorkSection>
        </div>

        {/* Finance / shortcuts */}
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <Banknote className="size-4 text-primary" />
              <h2 className="font-display text-lg font-medium">Earnings</h2>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Eligible only after report submission. Bank transfers require payout approval. Amounts are your 80% after Fanecto’s 20% fee.
            </p>
            <dl className="mt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground">
                  Pending (awaiting report)
                </dt>
                <dd className="tabular-nums font-medium">
                  {formatNaira(money.pending)}
                </dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground">Eligible</dt>
                <dd className="tabular-nums font-medium text-primary">
                  {formatNaira(money.eligible)}
                </dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-muted-foreground">Paid out</dt>
                <dd className="tabular-nums font-medium">
                  {formatNaira(money.paid)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <Link to="/inspector/earnings">Earnings</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link to={"/inspector/payouts" as never}>
                  {hasPayout ? "Payout account" : "Add payout account"}
                </Link>
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="font-display text-lg font-medium">Shortcuts</h2>
            <ul className="mt-3 space-y-1">
              {[
                {
                  to: "/inspector/inspections",
                  label: "Inspections",
                  icon: ClipboardList,
                },
                {
                  to: "/inspector/messages",
                  label: "Messages",
                  icon: MessageSquare,
                },
                {
                  to: "/inspector/availability",
                  label: "Availability",
                  icon: MapPin,
                },
                { to: "/inspector/payouts", label: "Payouts", icon: Wallet },
              ].map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to as never}
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-secondary/60"
                  >
                    <item.icon className="size-4 text-primary" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function StatusChip({
  icon,
  label,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  tone: "good" | "warn" | "muted";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        tone === "good" && "bg-emerald-50 text-emerald-900",
        tone === "warn" && "bg-amber-50 text-amber-950",
        tone === "muted" && "bg-secondary text-muted-foreground",
      )}
    >
      {icon}
      {label}
    </span>
  );
}

function MiniStat({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      to={href as never}
      className="rounded-2xl border border-border bg-card px-3 py-3 transition-colors hover:border-primary/30"
    >
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-display text-2xl tabular-nums">{value}</p>
    </Link>
  );
}

function WorkSection({
  title,
  empty,
  action,
  children,
}: {
  title: string;
  empty: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const items = Array.isArray(children) ? children.filter(Boolean) : [children];
  const has =
    items.some(Boolean) &&
    (Array.isArray(children) ? children.length > 0 : Boolean(children));
  return (
    <section>
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 className="font-display text-xl font-medium tracking-tight">
          {title}
        </h2>
        {action}
      </div>
      {!has || (Array.isArray(children) && children.length === 0) ? (
        <p className="rounded-2xl border border-dashed border-border bg-card/50 px-4 py-6 text-sm text-muted-foreground">
          {empty}
        </p>
      ) : (
        <ul className="space-y-2">{children}</ul>
      )}
    </section>
  );
}

function WorkRow({
  title,
  meta,
  status,
  href,
  image,
}: {
  title: string;
  meta: string;
  status: React.ReactNode;
  href: string;
  image?: string;
}) {
  return (
    <li>
      <Link
        to={href as never}
        className="flex gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/25"
      >
        {image ? (
          <ListingPhoto
            src={image}
            alt=""
            size="thumb"
            sizes="56px"
            width={56}
            height={56}
            className="size-14 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="size-14 shrink-0 rounded-xl bg-secondary" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-medium">{title}</p>
            {status}
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">{meta}</p>
        </div>
      </Link>
    </li>
  );
}

