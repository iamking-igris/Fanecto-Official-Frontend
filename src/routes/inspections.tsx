import { inspectionDisplay, inspectionProperty } from "@/lib/fanecto/inspection-display";
import { platformFeeAddedToStudentBill } from "@/lib/fanecto/inspection-finance";
import { InspectionMedia, InspectionMediaNotice } from "@/components/fanecto/inspection-media";
import { useInspectionDetail, useInspectionFeed } from "@/lib/fanecto/use-inspection-detail";
import { Loading } from "@/components/fanecto/loading";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EmptyState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { Stars } from "@/components/fanecto/stars";
import { InspectionPill } from "@/components/fanecto/status-pill";
import { FundsStatusBanner, LockedChatBanner } from "@/components/fanecto/inspection-status-banners";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTime, formatNaira, formatPlace } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { INSPECTION_DISCLAIMER } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";
import { z } from "zod";

const searchSchema = z.object({
  id: z.string().optional(),
  view: z.enum(["detail", "report"]).optional(),
});

export const Route = createFileRoute("/inspections")({
  component: InspectionsRoute,
  validateSearch: searchSchema,
});

function InspectionsRoute() {
  return (
    <RoleGate allow={["student", "seeker"]}>
      <InspectionsPage />
    </RoleGate>
  );
}

type Filter = "all" | "pending" | "upcoming" | "completed" | "cancelled";

function InspectionsPage() {
  const loader = useInspectionFeed();
  const quotes = useFanecto((s) => s.inspectionQuotes);
  const { id, view } = Route.useSearch();
  const user = useCurrentFanectoUser();
  const [filter, setFilter] = useState<Filter>("all");
  const inspections = useFanecto((s) => s.inspections.filter((i) => i.seekerId === user?.id));
  const properties = useFanecto((s) => s.properties);
  const users = useFanecto((s) => s.users);
  const conversations = useFanecto((s) => s.conversations);
  const payments = useFanecto((s) => s.payments);
  const refunds = useFanecto((s) => s.inspectionRefunds);
  const cancelInspection = useFanecto((s) => s.cancelInspection);
  const [cancelOpen, setCancelOpen] = useState(false);

  const filtered = useMemo(() => {
    return inspections.filter((i) => {
      if (filter === "pending")
        return [
          "payment_pending",
          "requested",
          "awaiting_confirmation",
          "paid",
          "awaiting_property_authorization",
        ].includes(i.status);
      if (filter === "upcoming") return ["confirmed", "scheduled", "in_progress"].includes(i.status);
      if (filter === "completed")
        return ["report_ready", "completed", "settlement_pending", "settled"].includes(i.status);
      if (filter === "cancelled")
        return ["declined", "access_declined", "cancelled", "disputed"].includes(i.status);
      return true;
    });
  }, [inspections, filter]);

  const selected = id ? inspections.find((i) => i.id === id) : filtered[0];
  const detail = useInspectionDetail(id ?? selected?.id);
  const conv = conversations.find((c) => c.inspectionId === selected?.id);
  const hasReport = selected?.reportStatus === "ready" || (!!selected?.report &&
    ["report_ready", "completed", "settlement_pending", "settled"].includes(selected.status));
  const showReport = view === "report" && selected;

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "upcoming", label: "Upcoming" },
    { id: "completed", label: "Completed" },
    { id: "cancelled", label: "Cancelled" },
  ];

  if (id && detail.loading) return <Loading />;
  if (id && (detail.error || !selected)) return (
    <div className="space-y-4">
      <p role="alert">{detail.error ?? "Inspection unavailable."}</p>
      <Button variant="outline" onClick={detail.retry}>Try again</Button>
      <Button asChild variant="outline"><Link to="/inspections">Back to inspections</Link></Button>
    </div>
  );
  if (!inspections.length && loader.error) return <div className="space-y-3"><p role="alert">{loader.error}</p><Button variant="outline" onClick={loader.retry}>Try again</Button></div>;
  if (!inspections.length && !loader.loaded) return <Loading/>;
  if (!inspections.length) {
    return (
      <div className="space-y-6">
        <PageHeader
          kicker="Inspections"
          title="Inspections"
          description="Track your property inspections and view completed inspection reports."
        />
        <EmptyState
          title="No inspections yet"
          body="Open a home and book an inspector. Choose an inspector, chat about timing and cost, then pay only after you accept their payment request. The report is physical observation — not a title search."
          action={
            <Button asChild>
              <Link to="/properties">Find a home</Link>
            </Button>
          }
        />
      </div>
    );
  }

  if (showReport && selected) {
    if (detail.loading) return <Loading />;
    if (detail.reportError) return <div className="space-y-3"><p role="alert">{detail.reportError}</p><Button variant="outline" onClick={detail.retry}>Retry report</Button><Button asChild variant="outline"><Link to="/inspections" search={{ id: selected.id }}>Back</Link></Button></div>;
    return (
      <ReportView
        inspectionId={selected.id}
        onRetry={detail.retry}
        onBack={() => {
          /* navigation via Link */
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Inspections"
        title="Inspections"
        description="Track your property inspections and view completed inspection reports. Reports reflect what the inspector observed — not legal title."
      />

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={cn(
              "min-h-10 rounded-full px-4 text-sm font-medium",
              filter === t.id ? "bg-primary text-primary-foreground" : "bg-secondary",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <ul className="space-y-2">
          {filtered.map((i) => {
            const p = inspectionProperty(i, properties.find((x) => x.id === i.propertyId));
            const { total, when, proposed } = inspectionDisplay(i, quotes);
            const insp = users.find((u) => u.id === i.inspectorId);
            const done = ["report_ready", "completed", "settlement_pending", "settled"].includes(
              i.status,
            );
            return (
              <li key={i.id}>
                <Link
                  to="/inspections"
                  search={{ id: i.id }}
                  className={cn(
                    "block rounded-xl bg-card px-4 py-3 shadow-[var(--shadow-border)] transition-colors",
                    selected?.id === i.id ? "ring-2 ring-primary/30" : "hover:bg-secondary/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{p.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {[p.area, p.city, i.inspectorName ?? insp?.displayName].filter(Boolean).join(" · ")}
                        {insp?.rating != null ? ` · ★ ${insp.rating}` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {total != null ? formatNaira(total) : "Quote not sent"}
                        {when ? ` · ${proposed ? "Proposed: " : ""}${formatDateTime(when)}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <InspectionPill status={i.status} />
                      {done ? (
                        <span className="text-[10px] font-medium text-primary">View report</span>
                      ) : null}
                    </div>
                  </div>
                </Link>
                <Link to="/people/$id" params={{id:i.inspectorId}} search={{from:"/inspections?id="+i.id}} className="inline-block px-4 py-2 text-sm font-medium text-primary">View inspector profile</Link>
              </li>
            );
          })}
        </ul>

        {selected && detail.loading ? <Loading /> : selected && detail.error ? (
          <div className="space-y-3"><p role="alert">{detail.error}</p><Button variant="outline" onClick={detail.retry}>Try again</Button></div>
        ) : selected ? (
          <InspectionDetail
            key={selected.id}
            inspectionId={selected.id}
            propertyId={selected.propertyId}
            inspectorId={selected.inspectorId}
            conversationId={selected.conversationId ?? conv?.id}
            hasReport={hasReport}
          />
        ) : null}
      </div>
    </div>
  );
}

function InspectionDetail({
  inspectionId,
  propertyId,
  inspectorId,
  conversationId,
  hasReport,
}: {
  inspectionId: string;
  propertyId: string;
  inspectorId: string;
  conversationId?: string;
  hasReport: boolean;
}) {
  const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId)!);
  const cachedProperty = useFanecto((s) => s.properties.find((p) => p.id === propertyId));
  const inspector = useFanecto((s) => s.users.find((u) => u.id === inspectorId));
  const quotes = useFanecto((s) => s.inspectionQuotes);
  const property = inspectionProperty(inspection, cachedProperty);
  const { quote, total, split, when, proposed } = inspectionDisplay(inspection, quotes);

  return (
    <Card className="space-y-4 p-4 sm:p-6">
      {/* A. Property header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Inspection detail
          </p>
          <h2 className="font-display text-xl font-medium">{property.title}</h2>
          <p className="text-sm text-muted-foreground">
            {formatPlace(property.area, property.city) || "Not set"}
          </p>
        </div>
        <InspectionPill status={inspection.status} />
      </div>

      {property.images[0] ? (
        <img
          src={property.images[0]}
          alt=""
          className="aspect-[16/9] w-full rounded-xl object-cover"
        />
      ) : null}

      {/* B–D. Inspector / Appointment / Fee — same structure always */}
      <div className="grid gap-3 sm:grid-cols-2 text-sm">
        <div>
          <p className="text-xs text-muted-foreground">Inspector</p>
          <p className="font-medium">{inspection.inspectorName ?? inspector?.displayName ?? "Inspector"}</p>
          {inspector?.rating != null ? (
            <p className="text-muted-foreground">★ {inspector.rating} platform rating</p>
          ) : null}
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{proposed ? "Proposed appointment" : "Appointment"}</p>
          <p className="font-medium">
            {when ? formatDateTime(when) : "To be confirmed"}
          </p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs text-muted-foreground">{!inspection.paidAt && quote ? "Quoted total" : "Student total"}</p>
          <p className="font-medium tabular-nums">{total != null ? formatNaira(total) : "Not quoted"}</p>
          <p className="text-xs text-muted-foreground">
            {quote && platformFeeAddedToStudentBill(quote) && split
              ? <>Inspector {formatNaira(split.inspector)} · Fanecto fee {formatNaira(split.fanecto)}</>
              : "You pay the inspector’s quoted fee. Fanecto’s 20% is deducted from the inspector’s payout."}
          </p>
        </div>
      </div>

      {/* State messages */}
      {!inspection.chatUnlocked &&
      inspection.status !== "declined" &&
      inspection.status !== "cancelled" ? (
        <LockedChatBanner
          role="student"
          hasQuote={!!quote}
        />
      ) : null}
      <FundsStatusBanner inspection={inspection} role="student" />

      {inspection.status === "awaiting_property_authorization" ? (
        <p className="rounded-xl bg-secondary/60 px-3 py-2 text-sm">
          Payment received. The landlord or authorised agent must approve property access before this visit is
          confirmed. Paying does not unlock the property.
        </p>
      ) : null}

      {inspection.status === "confirmed" || inspection.status === "scheduled" ? (
        <p className="rounded-xl bg-secondary/40 px-3 py-2 text-sm">
          ✓ Property access authorized · visit confirmed
        </p>
      ) : null}
      {inspection.status === "awaiting_confirmation" || inspection.status === "paid" ? (
        <p className="rounded-xl bg-secondary/60 px-3 py-2 text-sm">
          Payment received. Waiting for property access approval.
        </p>
      ) : null}

      {inspection.status === "requested" || inspection.status === "payment_pending" ? (
        <p className="rounded-xl bg-secondary/40 px-3 py-2 text-sm">
          {quote ? <>Your quote is ready. Review it in Payments and pay to unlock chat. <Link to="/payments" className="font-medium text-primary underline">View payment request</Link></> : "Waiting for the inspector’s price. Chat opens only after you pay."}
        </p>
      ) : null}

      {inspection.status === "declined" ? (
        <div className="rounded-xl border border-border bg-card p-4 text-sm">
          <p className="font-medium">You declined this price. No payment was taken.</p>
          {property.listingAvailable ? <Button asChild size="sm" className="mt-3">
            <Link to="/properties/$id" params={{ id: property.id }} search={{ inspect: "1" }}>
              Request inspection again
            </Link>
          </Button> : null}
        </div>
      ) : ["cancelled", "access_declined", "no_show"].includes(inspection.status) ? (
        <RefundStatusCard inspectionId={inspection.id} status={inspection.status} />
      ) : null}

      {/* Actions — same area, state-aware */}
      <div className="flex flex-wrap gap-2 border-t pt-4">
        {hasReport ? (
          <Button asChild size="sm">
            <Link to="/inspections" search={{ id: inspectionId, view: "report" }}>
              View report
            </Link>
          </Button>
        ) : null}
        {!["completed", "report_ready", "settled", "settlement_pending", "cancelled"].includes(
          inspection.status,
        ) ? (
          <CancelInspectionButton inspectionId={inspectionId} />
        ) : null}
        {property.listingAvailable ? <Button asChild variant="outline" size="sm">
          <Link
            to="/properties/$id"
            params={{ id: property.id }}
            search={{ from: `/inspections?id=${inspectionId}` }}
          >
            View property
          </Link>
        </Button> : null}
        {inspection.chatUnlocked && conversationId ? (
          <Button asChild variant="outline" size="sm">
            <Link to="/messages" search={{ c: conversationId }}>
              Message inspector
            </Link>
          </Button>
        ) : null}
      </div>

      {/* Rating — only when report ready and not yet rated */}
      {hasReport ? (
        <RateSection
          inspectionId={inspectionId}
          inspectorName={inspection.inspectorName ?? inspector?.displayName ?? "Inspector"}
          clientRating={inspection.clientRating}
          ratingSubmitted={!!inspection.ratingSubmitted}
        />
      ) : null}
    </Card>
  );
}



function RefundStatusCard({
  inspectionId,
  status,
}: {
  inspectionId: string;
  status: string;
}) {
  const refunds = useFanecto((s) =>
    s.inspectionRefunds.filter((r) => r.inspectionId === inspectionId),
  );
  const refund = refunds[0];
  const payment = useFanecto((s) =>
    s.payments.find(
      (p) =>
        p.kind === "inspection" &&
        (p as { inspectionId?: string }).inspectionId === inspectionId &&
        (p.status === "captured" || p.status === "settled" || p.status === "refunded"),
    ),
  );
  const reason =
    status === "access_declined"
      ? "Access was refused."
      : status === "declined"
        ? "The inspector declined this appointment."
        : status === "no_show"
          ? "Marked as not completed."
          : "This inspection was cancelled.";
  if (!refund && !payment) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm">
        <p className="font-medium">{reason}</p>
        <p className="mt-1 text-muted-foreground">No payment was taken, so there&apos;s nothing to refund.</p>
      </div>
    );
  }
  const steps = ["initiated", "processing", "refunded"] as const;
  const idx =
    refund?.status === "failed"
      ? -1
      : steps.indexOf((refund?.status as (typeof steps)[number]) ?? "initiated");
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">{reason}</p>
        <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold capitalize">
          {refund ? `Refund ${refund.status.replace(/_/g, " ")}` : "No refund record"}
        </span>
      </div>
      {refund ? (
        <>
          <p className="text-sm tabular-nums">
            Amount: {formatNaira(refund.amount)} · Ref {refund.id}
          </p>
          <p className="text-xs text-muted-foreground">
            Refunds are created and processed by the backend and its payment provider.
          </p>
          {refund.status === "failed" ? (
            <p className="text-sm text-destructive">Refund needs attention.</p>
          ) : (
            <ol className="flex flex-wrap gap-2 text-[11px]">
              {steps.map((s, i) => (
                <li
                  key={s}
                  className={
                    i <= idx
                      ? "rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary"
                      : "rounded-full bg-secondary px-2 py-0.5 text-muted-foreground"
                  }
                >
                  {s === "initiated" ? "Started" : s === "processing" ? "Processing" : "Refunded"}
                </li>
              ))}
            </ol>
          )}
        </>
      ) : null}
    </div>
  );
}


function CancelInspectionButton({ inspectionId }: { inspectionId: string }) {
  const cancelInspection = useFanecto((s) => s.cancelInspection);
  const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
  const payments = useFanecto((s) => s.payments);
  const properties = useFanecto((s) => s.properties);
  const users = useFanecto((s) => s.users);
  const [open, setOpen] = useState(false);
  if (!inspection) return null;
  const prop = properties.find((p) => p.id === inspection.propertyId);
  const inspector = users.find((u) => u.id === inspection.inspectorId);
  const captured = payments.find(
    (p) =>
      p.kind === "inspection" &&
      (p as { inspectionId?: string }).inspectionId === inspectionId &&
      (p.status === "captured" || p.status === "settled"),
  ) as { amount: number } | undefined;
  const paidAmount = captured?.amount ?? 0;

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        Cancel inspection
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Cancel this inspection?</DialogTitle>
            <DialogDescription>
              {prop?.title ?? "Property"} · {inspection.inspectorName ?? inspector?.displayName ?? "Inspector"}
              {inspection.scheduledAt ? ` · ${formatDateTime(inspection.scheduledAt)}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            <p className="capitalize text-muted-foreground">
              Status: {inspection.status.replace(/_/g, " ")}
            </p>
            {paidAmount > 0 ? (
              <p>
                Amount paid: <span className="font-medium tabular-nums">{formatNaira(paidAmount)}</span>. Cancelling
                an inspection is not supported by the backend yet.
              </p>
            ) : (
              <p>No payment has been captured for this inspection, so there is nothing to refund.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Go back
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                const r = await cancelInspection(inspectionId, "Student cancelled unfinished inspection");
                if (!r.ok) toast.error(r.error ?? "Could not cancel.");
                else {
                  toast.success("Cancelled.");
                  setOpen(false);
                }
              }}
            >
              Confirm cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function RateSection({
  inspectionId,
  inspectorName,
  clientRating,
  ratingSubmitted,
}: {
  inspectionId: string;
  inspectorName: string;
  clientRating?: number;
  ratingSubmitted: boolean;
}) {
  const rateInspection = useFanecto((s) => s.rateInspection);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");

  if (ratingSubmitted && clientRating) {
    return (
      <div className="rounded-xl border p-4 space-y-2">
        <p className="text-sm font-medium">You rated {inspectorName}</p>
        <div className="flex items-center gap-2">
          <Stars value={clientRating} />
          <span className="text-sm text-muted-foreground">{clientRating}/5</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border p-4 space-y-3">
      <p className="font-medium">Rate inspector</p>
      <p className="text-sm text-muted-foreground">How was your inspection experience with {inspectorName}?</p>
      <div className="flex flex-wrap gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} stars`}
            className="min-h-11 min-w-11 rounded-lg p-1"
            onClick={() => setRating(n)}
          >
            <Stars value={n <= rating ? n : 0} />
          </button>
        ))}
      </div>
      {rating > 0 ? (
        <p className="text-xs text-muted-foreground">{rating}/5 selected</p>
      ) : (
        <p className="text-xs text-muted-foreground">Select a rating to continue</p>
      )}
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Optional comment"
      />
      <Button
        size="sm"
        disabled={rating < 1}
        onClick={async () => {
          const r = await rateInspection(inspectionId, rating, text);
          if (!r.ok) toast.error(r.error ?? "Could not submit the rating.");
          else toast.success("Rating submitted");
        }}
      >
        Submit rating
      </Button>
    </div>
  );
}

function ReportView({
  inspectionId,
  onRetry,
}: {
  inspectionId: string;
  onRetry: () => void;
  onBack?: () => void;
}) {
  const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
  const cachedProperty = useFanecto((s) => s.properties.find((p) => p.id === inspection?.propertyId));
  const inspector = useFanecto((s) => s.users.find((u) => u.id === inspection?.inspectorId));
  const report = inspection?.report;

  if (!inspection || !report) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Report not available.</p>
        <Button asChild variant="outline">
          <Link to="/inspections" search={{ id: inspectionId }}>
            Back
          </Link>
        </Button>
      </div>
    );
  }

  const property = inspectionProperty(inspection, cachedProperty);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Inspection report
          </p>
          <h1 className="font-display text-2xl font-medium">{property.title}</h1>
          <p className="text-sm text-muted-foreground">
            {formatPlace(property.area, property.city) || "Not set"}
          </p>
        </div>
        <InspectionPill status={inspection.status} />
      </div>

      <Card className="space-y-1 p-4 text-sm">
        <p>
          <span className="text-muted-foreground">Inspected by</span>{" "}
          <span className="font-medium">{inspection.inspectorName ?? inspector?.displayName ?? "Inspector"}</span>
          {inspector?.rating != null ? ` · ★ ${inspector.rating}` : ""}
        </p>
        <p>
          <span className="text-muted-foreground">Appointment</span>{" "}
          {inspection.scheduledAt ? formatDateTime(inspection.scheduledAt) : "—"}
        </p>
        <p>
          <span className="text-muted-foreground">Submitted</span>{" "}
          {inspection.submittedAt || report.completedAt
            ? formatDateTime(inspection.submittedAt ?? report.completedAt!)
            : "—"}
        </p>
      </Card>

      <ReportSection title="Summary">
        <div className="grid gap-2 sm:grid-cols-2">
          {report.generalCondition ? (
            <Row label="Overall condition" value={report.generalCondition} />
          ) : report.conditionSummary ? (
            <Row label="Condition summary" value={report.conditionSummary} />
          ) : null}
          {report.water?.status ? <Row label="Water" value={report.water.status} /> : null}
          {report.electricity?.condition ? (
            <Row label="Electricity" value={report.electricity.condition} />
          ) : null}
          {report.matchesListing ? (
            <Row label="Matches listing" value={report.matchesListing} />
          ) : null}
        </div>
      </ReportSection>

      {(report.propertyType || report.accessible) && (
        <ReportSection title="Property basics">
          {report.propertyType ? <Row label="Property type" value={report.propertyType} /> : null}
          {report.generalCondition ? (
            <Row label="General condition" value={report.generalCondition} />
          ) : null}
          {report.matchesListing ? (
            <Row label="Matches listing" value={report.matchesListing} />
          ) : null}
          {report.accessible ? <Row label="Accessible" value={report.accessible} /> : null}
        </ReportSection>
      )}

      {report.water && Object.keys(report.water).length > 0 && (
        <ReportSection title="Water">
          {report.water.status ? <Row label="Running water" value={report.water.status} /> : null}
          {report.water.source ? <Row label="Source" value={report.water.source} /> : null}
          {report.water.availability ? (
            <Row label="Availability" value={report.water.availability} />
          ) : null}
          {report.water.pressure ? <Row label="Pressure" value={report.water.pressure} /> : null}
          {report.water.notes ? <p className="text-sm text-muted-foreground">{report.water.notes}</p> : null}
        </ReportSection>
      )}

      {report.electricity && Object.keys(report.electricity).length > 0 && (
        <ReportSection title="Electricity">
          {report.electricity.available ? (
            <Row label="Available" value={report.electricity.available} />
          ) : null}
          {report.electricity.condition ? (
            <Row label="Condition" value={report.electricity.condition} />
          ) : null}
          {report.electricity.backup ? <Row label="Backup" value={report.electricity.backup} /> : null}
          {report.electricity.meter ? <Row label="Meter" value={report.electricity.meter} /> : null}
          {report.electricity.fittings ? (
            <Row label="Fittings" value={report.electricity.fittings} />
          ) : null}
        </ReportSection>
      )}

      {report.utilities ? (
        <ReportSection title="Utilities observed">
          <p className="text-sm">{report.utilities}</p>
        </ReportSection>
      ) : null}

      {report.visibleIssues?.length ? (
        <ReportSection title="Visible issues">
          <ul className="list-disc pl-5 text-sm">
            {report.visibleIssues.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </ReportSection>
      ) : null}

      {report.listingVsObserved ? (
        <ReportSection title="Listing vs observed">
          <p className="text-sm">{report.listingVsObserved}</p>
        </ReportSection>
      ) : null}

      <ReportSection title="Inspector notes">
        <p className="whitespace-pre-wrap text-sm">{report.notes}</p>
      </ReportSection>

      {report.evidence?.length ? (
        <ReportSection title="Inspection evidence">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {report.evidence.map((url) => (
              <InspectionMedia key={url} url={url} onRetry={onRetry} />
            ))}
          </div>
        </ReportSection>
      ) : null}

      {report.videoUrl ? (
        <ReportSection title="Inspection video">
          <InspectionMedia url={report.videoUrl} video onRetry={onRetry} />
        </ReportSection>
      ) : null}

      <InspectionMediaNotice unavailable={report.mediaUnavailable} onRetry={onRetry} />
      <p className="rounded-xl border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground">
        {report.disclaimer || INSPECTION_DISCLAIMER}
      </p>

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link to="/inspections" search={{ id: inspectionId }}>
            Back to inspection
          </Link>
        </Button>
        {property.listingAvailable ? <Button asChild variant="outline">
          <Link
            to="/properties/$id"
            params={{ id: property.id }}
            search={{ from: `/inspections?id=${inspectionId}` }}
          >
            View property
          </Link>
        </Button> : null}
      </div>
    </div>
  );
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="font-display text-lg font-medium">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-secondary/50 px-3 py-2 text-sm">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}


