import { compareTimestamps } from "@/lib/fanecto/safe-order";
import { RentCard, RentSchedule, outstanding, useRentFeed } from "@/components/fanecto/rent-record";
import { Loading } from "@/components/fanecto/loading";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { PaymentPendingNotice, usePaymentConfig } from "@/components/fanecto/payment-pending";
import { verifyCheckout } from "@/api/services/payments";
import { PaymentPill } from "@/components/fanecto/status-pill";
import { RoleGate } from "@/components/layout/role-gate";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { formatDate, formatNaira } from "@/lib/fanecto/format";
import { platformFeeAddedToStudentBill } from "@/lib/fanecto/inspection-finance";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";
import { ReportDisputeButton } from "@/components/fanecto/report-dispute";

export const Route = createFileRoute("/payments")({ component: PaymentsRoute });

function PaymentsRoute() {
  return (
    <RoleGate allow={["student", "seeker"]}>
      <PaymentsPage />
    </RoleGate>
  );
}

type KindFilter = "all" | "rental" | "inspection" | "roommate";
type StatusFilter = "all" | "captured" | "settled" | "settlement_pending" | "failed" | "disputed";

function amountOf(p: {
  kind: string;
  grossRent?: number;
  amount?: number;
}) {
  if (p.kind === "rental") return p.grossRent ?? 0;
  return p.amount ?? 0;
}

function typeLabel(kind: string) {
  if (kind === "rental") return "Rent";
  if (kind === "inspection") return "Inspection";
  if (kind === "roommate") return "Roommate";
  return kind;
}

function PaymentsPage() {
  const loader=useFanecto(s=>s.loaders.payments);
  useEffect(()=>{
    const s=useFanecto.getState();
    void s.loadInspections();
    void s.loadPayments({force:true});
  },[]);
  const user = useCurrentFanectoUser();
  const paymentConfig = usePaymentConfig();
  const includeTests = paymentConfig?.include_test_history === true;
  const payments = useFanecto((s) =>
    s.payments.filter((p) => "payerId" in p && p.payerId === user?.id && (includeTests || !p.test)),
  );
  useRentFeed();
  const requests = useFanecto((s) =>
    s.paymentRequests.filter((r) => r.toUserId === user?.id && outstanding(r)),
  );
  const properties = useFanecto((s) => s.properties);
  const users = useFanecto((s) => s.users);
  const inspectionQuotesOpen = useFanecto((s) =>
    s.inspectionQuotes.filter(
      (q) =>
        q.studentId === user?.id &&
        (q.status === "awaiting_student" || q.status === "accepted"),
    ),
  );
  const respondInspectionQuote = useFanecto((s) => s.respondInspectionQuote);
  const payInspectionQuote = useFanecto((s) => s.payInspectionQuote);
  const paymentReady = !!paymentConfig && paymentConfig.mode !== "disabled";

  const openRequestCount = requests.length + inspectionQuotesOpen.length;

  const [q, setQ] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [detailId, setDetailId] = useState<string | null>(null);

  const totalPaid = useMemo(
    () =>
      payments
        .filter((p) => (p.status === "captured" || p.status === "settled"))
        .reduce((sum, p) => sum + amountOf(p), 0),
    [payments],
  );

  const filtered = useMemo(() => {
    return [...payments]
      .filter((p) => {
        if (kind !== "all" && p.kind !== kind) return false;
        if (status !== "all" && p.status !== status) return false;
        if (q.trim()) {
          const propId = "propertyId" in p ? (p as { propertyId?: string }).propertyId : undefined;
          const prop = propId ? properties.find((x) => x.id === propId) : undefined;
          const hay = `${p.reference} ${p.kind} ${p.status} ${prop?.title ?? ""}`.toLowerCase();
          if (!hay.includes(q.toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => compareTimestamps(a.createdAt, b.createdAt, 'desc'));
  }, [payments, kind, status, q, properties]);

  const detail = detailId ? payments.find((p) => p.id === detailId) : undefined;

  function propertyFor(p: (typeof payments)[0]) {
    if ("propertyId" in p && (p as { propertyId?: string }).propertyId) {
      return properties.find((x) => x.id === (p as { propertyId: string }).propertyId);
    }
    return undefined;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        kicker="Payments"
        title="Payments"
        description="Rent schedule for confirmed tenancies, open requests, and payment history."
      />


      <RentSchedule/>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard
          label="Total paid"
          value={formatNaira(totalPaid)}
          hint="Confirmed transactions"
        />
        <StatCard label="Transactions" value={String(payments.length)} hint="All records" />
        <StatCard
          label="Open requests"
          value={String(openRequestCount)}
          hint={openRequestCount ? "Action needed" : "None pending"}
          emphasize={openRequestCount > 0}
        />
      </div>

      {/* Requests — rent (landlord/agent) + inspection quotes (inspector) */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Payment requests
        </h2>
        {openRequestCount === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-4 py-6 text-center">
            <p className="text-sm text-muted-foreground">
              No open requests. Rent requests from a landlord or agent, and inspection payment requests from an
              inspector, appear here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {inspectionQuotesOpen.map((iq) => {
              const prop = properties.find((p) => p.id === iq.propertyId);
              const insp = users.find((u) => u.id === iq.inspectorId);
              const needsAccept = iq.status === "awaiting_student";
              return (
                <li
                  key={iq.id}
                  className="rounded-2xl border border-primary/20 bg-card p-4 shadow-[var(--shadow-border)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                        Inspection payment request
                      </p>
                      <p className="mt-1 font-medium leading-snug">{prop?.title ?? "Property"}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {insp ? `From ${insp.displayName} (Inspector)` : "From inspector"}
                        {" · "}Appointment {formatDate(iq.scheduledAt)}
                      </p>
                      {iq.note ? (
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{iq.note}</p>
                      ) : null}
                      <p className="mt-1 text-xs capitalize text-muted-foreground">
                        Status: {iq.status.replace(/_/g, " ")}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
                    <div className="text-sm">
                      <p className="text-muted-foreground">
                        Inspection {formatNaira(iq.inspectionFee)}
                        {iq.transportFee > 0 ? ` + transport ${formatNaira(iq.transportFee)}` : ""}
                        {iq.otherFee > 0 ? ` + other ${formatNaira(iq.otherFee)}` : ""}
                        {platformFeeAddedToStudentBill(iq)
                          ? ` + Fanecto fee (20%) ${formatNaira(iq.fanectoShare)}` : ""}
                      </p>
                      <p className="text-lg font-semibold tabular-nums">{formatNaira(iq.totalPayable)}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {needsAccept ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              const res = await respondInspectionQuote(iq.id, "decline");
                              if (!res.ok) toast.error(res.error ?? "Could not decline");
                              else toast.message("Request declined.");
                            }}
                          >
                            Decline
                          </Button>
                          <Button
                            size="sm"
                            onClick={async () => {
                              const acc = await respondInspectionQuote(iq.id, "accept");
                              if (!acc.ok) {
                                toast.error(acc.error ?? "Could not accept");
                                return;
                              }
                              if (!paymentReady) {
                                toast.message(
                                  "Quote accepted. Online checkout is currently unavailable.",
                                );
                                return;
                              }
                              const pay = await payInspectionQuote(iq.id);
                              if (!pay.ok) toast.error(pay.error ?? "Could not pay");
                              else if (pay.pending) toast.message("Payment pending. We check automatically; do not pay again if you already paid.");
                              else toast.success("Inspection payment confirmed.");
                            }}
                          >
                            {paymentReady ? <>Accept &amp; pay {formatNaira(iq.totalPayable)}</> : "Accept"}
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            disabled={!paymentReady}
                            onClick={async () => {
                              if (!paymentReady) return;
                              const pay = await payInspectionQuote(iq.id);
                              if (!pay.ok) toast.error(pay.error ?? "Could not pay");
                              else if (pay.pending) toast.message("Payment pending. We check automatically; do not pay again if you already paid.");
                              else toast.success("Inspection payment confirmed.");
                            }}
                          >
                            Pay now · {formatNaira(iq.totalPayable)}
                          </Button>
                          {paymentReady ? null : <PaymentPendingNotice compact />}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
            {requests.map(r=><li key={r.id}><RentCard r={r}/></li>)}
          </ul>
        )}
      </section>

      {/* History */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Transaction history
          </h2>
          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="h-9 border-0 bg-secondary/70 pl-8 shadow-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["all", "rental", "inspection", "roommate"] as const).map((k) => (
            <Chip key={k} active={kind === k} onClick={() => setKind(k)}>
              {k === "all" ? "All" : typeLabel(k)}
            </Chip>
          ))}
          <span className="mx-1 hidden h-6 w-px bg-border sm:inline-block" />
          {(["all", "captured", "settled", "settlement_pending", "failed", "disputed"] as const).map(
            (s) => (
              <Chip key={s} active={status === s} onClick={() => setStatus(s)} muted>
                {s === "all" ? "Any status" : s.replace(/_/g, " ")}
              </Chip>
            ),
          )}
        </div>

        {!loader.loaded && !payments.length && !loader.error ? <Loading/> : loader.error && !payments.length ? <p role="alert">{loader.error}</p> : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 px-4 py-10 text-center">
            <p className="font-medium">No matching transactions</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {payments.length === 0
                ? "Rent, inspection, and roommate payments will appear here."
                : "Try clearing search or filters."}
            </p>
            {(kind !== "all" || status !== "all" || q) && (
              <Button
                className="mt-3"
                size="sm"
                variant="outline"
                onClick={() => {
                  setKind("all");
                  setStatus("all");
                  setQ("");
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <ul className="overflow-hidden rounded-2xl border border-border bg-card">
            {filtered.map((p, i) => {
              const prop = propertyFor(p);
              return (
                <li key={p.id} className={cn(i > 0 && "border-t border-border")}>
                  <button
                    type="button"
                    onClick={() => setDetailId(p.id)}
                    className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-secondary/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="max-w-full truncate text-sm font-medium tabular-nums">{p.reference}</span>
                        <span className="text-xs text-muted-foreground">· {typeLabel(p.kind)}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {formatDate(p.createdAt)}
                        {prop ? ` · ${prop.title}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-semibold tabular-nums">
                        {formatNaira(amountOf(p))}
                      </span>
                      <PaymentPill status={p.status} />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Dialog open={Boolean(detail)} onOpenChange={(o) => !o && setDetailId(null)}>
        <DialogContent className="max-w-sm">
          {detail ? (
            <>
              <DialogHeader>
                <DialogTitle>Transaction detail</DialogTitle>
              </DialogHeader>
              <dl className="space-y-2.5 text-sm">
                <DetailRow label="Reference" value={detail.reference} mono />
                <DetailRow label="Type" value={typeLabel(detail.kind)} />
                <DetailRow label="Date" value={formatDate(detail.createdAt)} />
                {propertyFor(detail) ? (
                  <DetailRow label="Property" value={propertyFor(detail)!.title} />
                ) : null}
                <DetailRow
                  label="Amount"
                  value={formatNaira(amountOf(detail))}
                  mono
                />
                {detail.test && <DetailRow label="Mode" value="Test · No funds moved"/>}
                {detail.kind !== "rental" && detail.status === "initiated" && (
                  <><p className="text-xs text-muted-foreground">Checking payment automatically. Do not pay again if you have already paid.</p><Button size="sm" variant="outline" onClick={async () => {
                    try {
                      const result = await verifyCheckout(detail.reference);
                      const store = useFanecto.getState();
                      await store.loadPayments({ force: true });
                      void store.loadInspections({ force: true });
                      void store.loadConnections({ force: true });
                      void store.loadConversations({ force: true });
                      toast.message(result.status === "pending" ? "Not yet confirmed." : "Payment status: " + result.status);
                    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not verify payment"); }
                  }}>Check now</Button></>
                )}
                {detail.kind === "roommate" ? (
                  <p className="text-xs text-muted-foreground">
                    Roommate connection fee only — not a guarantee of acceptance.
                  </p>
                ) : null}
                {detail.kind === "rental" && detail.fanectoFee > 0 && <DetailRow label="Includes Fanecto fee" value={formatNaira(detail.fanectoFee)} />}
                {detail.kind === "inspection" && <>
                  <DetailRow label="Inspector receives" value={formatNaira(detail.inspectorShare)} />
                  <DetailRow label="Fanecto fee (20%)" value={formatNaira(detail.fanectoShare)} />
                </>}
                <DetailRow label="Status" value={detail.status.replace(/_/g, " ")} />
              </dl>
              <p className="text-xs text-muted-foreground">
                Payment record from Fanecto — not a bank-confirmed receipt.
              </p>
              <ReportDisputeButton
                context={{
                  type: "dispute",
                  category: "payment",
                  paymentId: detail.id,
                  subject: `Payment ${detail.reference}`,
                }}
              />
              <DialogFooter>
                <Button onClick={() => setDetailId(null)}>Close</Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  emphasize,
}: {
  label: string;
  value: string;
  hint: string;
  emphasize?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-card p-3 sm:p-4",
        emphasize ? "border-primary/30" : "border-border",
      )}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:text-xs">
        {label}
      </p>
      <p className="mt-1 truncate text-base font-semibold tabular-nums tracking-tight sm:text-xl">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground sm:text-xs">{hint}</p>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  muted,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full px-3 py-2 text-xs font-medium capitalize transition-colors",
        active
          ? muted
            ? "bg-foreground text-background"
            : "bg-primary text-primary-foreground"
          : "bg-secondary text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function DetailRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className={cn("text-right font-medium capitalize", mono && "tabular-nums normal-case")}>
        {value}
      </dd>
    </div>
  );
}

