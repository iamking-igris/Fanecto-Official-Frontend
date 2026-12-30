import { Calendar, Receipt } from "lucide-react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PaymentPendingNotice, usePaymentConfig } from "@/components/fanecto/payment-pending";
import { ListingPhoto } from "@/components/fanecto/listing-photo";
import { listingCoverPhoto } from "@/lib/fanecto/listing-image";
import { formatDateTime, formatNaira, formatPlace } from "@/lib/fanecto/format";
import { platformFeeAddedToStudentBill } from "@/lib/fanecto/inspection-finance";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { InspectionQuote } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

function pillFor(
  quote: InspectionQuote,
  access?: string,
): { label: string; className: string } {
  if (quote.status === "awaiting_student") {
    return { label: "Awaiting your response", className: "bg-amber-50 text-amber-900" };
  }
  if (quote.status === "accepted") {
    return { label: "Accepted · payment due", className: "bg-primary/10 text-primary" };
  }
  if (quote.status === "paid") {
    if (access === "approved") {
      return { label: "Paid · access approved", className: "bg-emerald-50 text-emerald-900" };
    }
    if (access === "declined") {
      return { label: "Access refused · refund started", className: "bg-red-50 text-red-900" };
    }
    return { label: "Paid · awaiting access approval", className: "bg-emerald-50 text-emerald-900" };
  }
  if (quote.status === "declined") {
    return { label: "Declined", className: "bg-secondary text-muted-foreground" };
  }
  if (quote.status === "superseded") {
    return { label: "Replaced", className: "bg-secondary text-muted-foreground" };
  }
  if (quote.status === "cancelled") {
    return { label: "Withdrawn", className: "bg-secondary text-muted-foreground" };
  }
  return { label: quote.status.replace(/_/g, " "), className: "bg-secondary text-muted-foreground" };
}

export function InspectionQuoteCard({
  quoteId,
  preview,
  mine,
}: {
  quoteId: string;
  preview?: boolean;
  /** true when current user is the sender (inspector) */
  mine?: boolean;
}) {
  const user = useCurrentFanectoUser();
  const quote = useFanecto((s) => s.inspectionQuotes.find((q) => q.id === quoteId));
  const property = useFanecto((s) =>
    quote ? s.properties.find((p) => p.id === quote.propertyId) : undefined,
  );
  const inspection = useFanecto((s) =>
    quote ? s.inspections.find((i) => i.id === quote.inspectionId) : undefined,
  );
  const respondInspectionQuote = useFanecto((s) => s.respondInspectionQuote);
  const payInspectionQuote = useFanecto((s) => s.payInspectionQuote);
  const withdrawQuote = useFanecto((s) => s.withdrawQuote);
  const latest = useFanecto((s) => {
    if (!quote) return false;
    const list = s.inspectionQuotes
      .filter((q) => q.inspectionId === quote.inspectionId)
      .sort((a, b) => (b.version ?? 1) - (a.version ?? 1));
    return list[0]?.id === quote.id;
  });
  const [splitOpen, setSplitOpen] = useState(Boolean(user?.role === "inspector"));
  const [busy, setBusy] = useState(false);
  const paymentConfig = usePaymentConfig();
  const paymentReady = !!paymentConfig && paymentConfig.mode !== "disabled";

  if (!quote) {
    return (
      <div className="rounded-2xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
        Payment request unavailable
      </div>
    );
  }

  const isStudent = user?.id === quote.studentId;
  const isInspector = user?.id === quote.inspectorId;
  const muted =
    quote.status === "superseded" || quote.status === "cancelled" || quote.status === "declined";
  const pill = pillFor(quote, inspection?.propertyAuthorizationStatus);
  const showActions = !preview && latest && !muted;

  async function run(
    fn: () => { ok: boolean; error?: string } | Promise<{ ok: boolean; error?: string }>,
    okMsg?: string,
  ) {
    if (busy) return;
    setBusy(true);
    try {
      const r = await fn();
      if (!r.ok) toast.error(r.error ?? "Something went wrong");
      else if (okMsg) toast.success(okMsg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="group"
      aria-label={`Payment request, ${pill.label}, total ${formatNaira(quote.totalPayable)}`}
      className={cn(
        "w-full max-w-[calc(100%-8px)] space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-sm sm:max-w-[420px] lg:max-w-[440px]",
        muted && "opacity-70",
        mine ? "rounded-br-md" : "rounded-bl-md",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-medium">
          <Receipt className="size-4 text-primary" />
          {isStudent ? "Inspection payment request" : "Payment request"}
          {quote.version ? (
            <span className="text-xs font-normal text-muted-foreground">v{quote.version}</span>
          ) : null}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold",
            pill.className,
          )}
        >
          {pill.label}
        </span>
      </div>

      {property ? (
        <Link
          to="/properties/$id"
          params={{ id: property.id }}
          className="flex items-center gap-2 rounded-xl bg-secondary/50 p-2 transition-colors hover:bg-secondary"
        >
          {property.images[0] ? (
            <ListingPhoto
              photo={listingCoverPhoto(property) ?? { url: property.images[0] }}
              alt=""
              size="thumb"
              sizes="40px"
              width={40}
              height={40}
              className="hidden size-10 rounded-lg object-cover min-[360px]:block"
            />
          ) : (
            <div className="hidden size-10 rounded-lg bg-secondary min-[360px]:block" />
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{property.title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {formatPlace(property.area, property.city) || "Not set"}
            </p>
          </div>
        </Link>
      ) : null}

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Calendar className="size-3.5" />
        {formatDateTime(quote.scheduledAt)}
      </div>

      <dl className="space-y-1 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted-foreground">Inspection fee</dt>
          <dd className={cn("tabular-nums", muted && "line-through")}>
            {formatNaira(quote.inspectionFee)}
          </dd>
        </div>
        {quote.transportFee > 0 ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Transport</dt>
            <dd className={cn("tabular-nums", muted && "line-through")}>
              {formatNaira(quote.transportFee)}
            </dd>
          </div>
        ) : null}
        {quote.otherFee > 0 ? (
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{quote.otherLabel ?? "Other"}</dt>
            <dd className={cn("tabular-nums", muted && "line-through")}>
              {formatNaira(quote.otherFee)}
            </dd>
          </div>
        ) : null}
        {platformFeeAddedToStudentBill(quote) && (
          <div className="flex justify-between gap-3">
            <dt>Fanecto fee (20%)</dt>
            <dd className="tabular-nums">{formatNaira(quote.fanectoShare)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3 border-t border-border pt-1.5">
          <dt className="font-medium">Total payable</dt>
          <dd
            className={cn(
              "text-lg font-semibold tabular-nums",
              muted && "line-through text-muted-foreground",
            )}
          >
            {formatNaira(quote.totalPayable)}
          </dd>
        </div>
        {isInspector && !platformFeeAddedToStudentBill(quote) ? (
          <>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Fanecto fee (20%, deducted)</dt>
              <dd className="tabular-nums">{formatNaira(quote.fanectoShare)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-medium">You receive</dt>
              <dd className="tabular-nums font-medium">{formatNaira(quote.inspectorShare)}</dd>
            </div>
          </>
        ) : null}
      </dl>

      <button
        type="button"
        className="text-left text-xs text-muted-foreground underline-offset-2 hover:underline"
        onClick={() => setSplitOpen((v) => !v)}
      >
        {splitOpen ? "Hide" : "Payment breakdown"}
      </button>
      {splitOpen ? (
        <div className="space-y-0.5 rounded-lg bg-secondary/40 px-2.5 py-2 text-xs text-muted-foreground">
          <div className="flex justify-between gap-2">
            <span>{platformFeeAddedToStudentBill(quote) ? "Fanecto fee" : "Fanecto fee (deducted from inspector)"}</span>
            <span className="tabular-nums">{formatNaira(quote.fanectoShare)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Inspector receives</span>
            <span className="tabular-nums">{formatNaira(quote.inspectorShare)}</span>
          </div>

        </div>
      ) : null}

      {quote.note ? (
        <p className="line-clamp-2 text-xs text-muted-foreground">{quote.note}</p>
      ) : null}

      {quote.status === "awaiting_student" && isStudent ? (
        <p className="text-xs text-muted-foreground">
          You only pay after you accept. Payment doesn&apos;t give the inspector property access: the landlord
          or agent must still approve.
        </p>
      ) : null}
      {quote.status === "awaiting_student" && isInspector ? (
        <p className="text-xs text-muted-foreground">Waiting for the student&apos;s response.</p>
      ) : null}
      {quote.status === "paid" && inspection?.propertyAuthorizationStatus === "pending" ? (
        <p className="text-xs text-muted-foreground">
          Payment received. The landlord or agent must approve access before the visit.
          {isInspector ? " You can&apos;t visit yet." : ""}
        </p>
      ) : null}

      {showActions && isStudent && quote.status === "awaiting_student" ? (
        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
          <Button
            className="min-h-11 w-full sm:flex-1"
            disabled={busy}
            onClick={() =>
              run(
                () => respondInspectionQuote(quote.id, "accept"),
                paymentReady
                  ? "Quote accepted — complete payment"
                  : "Quote accepted. Payment is pending backend connection.",
              )
            }
          >
            {paymentReady ? (
              <>
                Accept quote
              </>
            ) : (
              "Accept"
            )}
          </Button>
          <Button
            variant="outline"
            className="min-h-11 w-full sm:flex-1"
            disabled={busy}
            onClick={() => {
              run(() => respondInspectionQuote(quote.id, "decline"));
              toast.message("Declined. No payment was taken.");
            }}
          >
            Decline
          </Button>
        </div>
      ) : null}

      {showActions && isStudent && quote.status === "accepted" ? (
        <div className="space-y-2">
          <Button
            className="min-h-11 w-full"
            disabled={busy || !paymentReady}
            onClick={() =>
              run(async () => {
                const r = await payInspectionQuote(quote.id);
                if (r.ok && r.pending) toast.message("Payment pending. We check automatically; do not pay again if you already paid.");
                else if (r.ok) toast.success("Inspection payment confirmed");
                return r;
              })
            }
          >
            Pay now · {formatNaira(quote.totalPayable)}
          </Button>
          {paymentReady ? null : <PaymentPendingNotice compact />}
        </div>
      ) : null}

      {showActions && isInspector && ["awaiting_student", "accepted"].includes(quote.status) ? (
        <Button
          variant="ghost"
          className="min-h-11 w-full text-xs"
          disabled={busy}
          onClick={() => {
            if (!window.confirm("Withdraw this request?")) return;
            run(() => withdrawQuote(quote.id), "Request withdrawn");
          }}
        >
          Withdraw request
        </Button>
      ) : null}

      {quote.status === "superseded" && quote.supersededBy ? (
        <p className="text-xs text-muted-foreground">See newer request in this conversation.</p>
      ) : null}

      <p className="text-xs text-muted-foreground">Sent {formatDateTime(quote.createdAt)}</p>
    </div>
  );
}

