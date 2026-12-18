import { Loading } from "@/components/fanecto/loading";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/fanecto/page-header";
import { PaymentPendingNotice, isPaymentIntegrationReady } from "@/components/fanecto/payment-pending";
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
import { formatDate, formatNaira, formatPlace } from "@/lib/fanecto/format";
import { countdownLabel, daysUntil } from "@/lib/fanecto/rent-schedule";
import { Link } from "@tanstack/react-router";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";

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
  fanectoFee?: number;
  amount?: number;
}) {
  if (p.kind === "rental") return (p.grossRent ?? 0) + (p.fanectoFee ?? 0);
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
    void s.loadRentRequests();
    void s.loadInspections();
    void s.loadPayments();
  },[]);
  const user = useCurrentFanectoUser();
  const payments = useFanecto((s) =>
    s.payments.filter((p) => "payerId" in p && p.payerId === user?.id),
  );
  const requests = useFanecto((s) =>
    s.paymentRequests.filter((r) => r.toUserId === user?.id && r.status === "awaiting_payment"),
  );
  const properties = useFanecto((s) => s.properties);
  const users = useFanecto((s) => s.users);
  const tenancies = useFanecto((s) =>
    s.tenancies.filter((t) => t.tenantId === user?.id && t.status === "active"),
  );
  const rentObligations = useFanecto((s) => s.rentObligations);
  const startRentalConversation = useFanecto((s) => s.startRentalConversation);
  const refunds = useFanecto((s) => s.inspectionRefunds);
  const inspectionQuotesOpen = useFanecto((s) =>
    s.inspectionQuotes.filter(
      (q) =>
        q.studentId === user?.id &&
        (q.status === "awaiting_student" || q.status === "accepted"),
    ),
  );
  const respondInspectionQuote = useFanecto((s) => s.respondInspectionQuote);
  const payInspectionQuote = useFanecto((s) => s.payInspectionQuote);
  const payPaymentRequest = useFanecto((s) => s.payPaymentRequest);

  // No genuine payment integration yet — every pay control stays disabled.
  const paymentReady = isPaymentIntegrationReady();

  const openRequestCount = requests.length + inspectionQuotesOpen.length;

  const [q, setQ] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [detailId, setDetailId] = useState<string | null>(null);

  const totalPaid = useMemo(
    () =>
      payments
        .filter((p) => p.status === "captured" || p.status === "settled")
        .reduce((sum, p) => sum + amountOf(p as { kind: string; grossRent?: number; fanectoFee?: number; amount?: number }), 0),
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
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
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
        description="Rent schedule for confirmed tenancies, open requests, and payment history. The 5% Fanecto fee applies only to rent paid through Fanecto."
      />


      {/* Rent schedule — confirmed tenancies only */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Rent schedule
        </h2>
        {tenancies.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Your rent schedule appears here once a tenancy is confirmed.
          </p>
        ) : (
          <ul className="space-y-3">
            {tenancies.map((tn) => {
              const prop = properties.find((x) => x.id === tn.propertyId);
              const next = rentObligations
                .filter(
                  (o) =>
                    o.tenancyId === tn.id &&
                    (o.status === "upcoming" || o.status === "due" || o.status === "overdue"),
                )
                .sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
              const days = next ? daysUntil(next.dueDate) : null;
              const cd = days != null ? countdownLabel(days) : null;
              return (
                <li key={tn.id} className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                  {prop?.images?.[0] ? (
                    <img
                      src={prop.images[0]}
                      alt=""
                      className="size-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="size-14 shrink-0 rounded-xl bg-secondary" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{prop?.title ?? "Property"}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPlace(prop?.area, prop?.city) || "Not set"} ·{" "}
                      {tn.frequency === "monthly" ? "Monthly" : "Yearly"} rent{" "}
                      {formatNaira(tn.frequency === "monthly" ? Math.round(tn.annualRent / 12) : tn.annualRent)}
                    </p>
                    {next && cd ? (
                      <p
                        className={
                          cd.tone === "green"
                            ? "mt-1 text-sm text-emerald-800"
                            : cd.tone === "yellow"
                              ? "mt-1 text-sm text-amber-800"
                              : "mt-1 text-sm text-red-800"
                        }
                      >
                        Next due {formatDate(next.dueDate)} · {cd.text}
                        <span className="sr-only"> ({cd.tone} urgency)</span>
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-muted-foreground">No upcoming obligation on file.</p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {next && next.status !== "paid" ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          toast.message(
                            "Use Review & pay from the landlord payment request or property flow.",
                          );
                        }}
                      >
                        Review &amp; pay
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        if (!prop) return;
                        const r = await startRentalConversation(prop.id);
                        if (r.ok && r.conversationId) {
                          window.location.href = `/messages?c=${r.conversationId}`;
                        } else {
                          toast.error(r.error ?? "Could not open conversation");
                        }
                      }}
                    >
                      Message landlord
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatCard
          label="Total paid"
          value={formatNaira(totalPaid)}
          hint="Captured & settled"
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
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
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
                        {" · "}20/80 split after payment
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
                                  "Quote accepted. Payment stays pending until the backend payment contract is live.",
                                );
                                return;
                              }
                              const pay = await payInspectionQuote(iq.id);
                              if (!pay.ok) toast.error(pay.error ?? "Could not pay");
                              else if (pay.mock)
                                toast.message(
                                  pay.note ?? "No payment provider is configured — the server recorded a mock capture.",
                                );
                              else toast.success("Inspection payment captured.");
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
                              else if (pay.mock)
                                toast.message(
                                  pay.note ?? "No payment provider is configured — the server recorded a mock capture.",
                                );
                              else toast.success("Inspection payment captured.");
                            }}
                          >
                            Pay {formatNaira(iq.totalPayable)}
                          </Button>
                          {paymentReady ? null : <PaymentPendingNotice compact />}
                        </>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
            {requests.map((r) => {
              const prop = properties.find((p) => p.id === r.propertyId);
              const from = users.find((u) => u.id === r.fromUserId);
              return (
                <li
                  key={r.id}
                  className="rounded-2xl border border-primary/20 bg-card p-4 shadow-[var(--shadow-border)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                        Rental payment request
                      </p>
                      <p className="mt-1 font-medium leading-snug">{prop?.title ?? "Property"}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {from ? `From ${from.displayName}` : "From landlord / agent"}
                        {" · "}Due {formatDate(r.dueDate)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
                    <div className="text-sm">
                      <p className="text-muted-foreground">
                        Rent {formatNaira(r.annualRent)} + 5% {formatNaira(r.fanectoFee)}
                      </p>
                      <p className="text-lg font-semibold tabular-nums">{formatNaira(r.totalPayable)}</p>
                    </div>
                    <div className="space-y-2">
                      <Button
                        size="sm"
                        onClick={async () => {
                          const res = await payPaymentRequest(r.id);
                          if (!res.ok) {
                            toast.error(res.error ?? "Payment could not be completed.");
                            return;
                          }
                          if (res.note) toast.message(res.note);
                          else toast.success("Payment captured.");
                        }}
                      >
                        Pay {formatNaira(r.totalPayable)}
                      </Button>
                      {paymentReady ? null : <PaymentPendingNotice compact />}
                    </div>
                  </div>
                </li>
              );
            })}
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
                        <span className="text-sm font-medium tabular-nums">{p.reference}</span>
                        <span className="text-xs text-muted-foreground">· {typeLabel(p.kind)}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {formatDate(p.createdAt)}
                        {prop ? ` · ${prop.title}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-semibold tabular-nums">
                        {formatNaira(amountOf(p as { kind: string; grossRent?: number; fanectoFee?: number; amount?: number }))}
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
                  value={formatNaira(
                    amountOf(
                      detail as {
                        kind: string;
                        grossRent?: number;
                        fanectoFee?: number;
                        amount?: number;
                      },
                    ),
                  )}
                  mono
                />
                {detail.kind === "rental" ? (
                  <>
                    <DetailRow
                      label="Rent"
                      value={formatNaira((detail as { grossRent: number }).grossRent)}
                      mono
                    />
                    <DetailRow
                      label="Fanecto fee (5%)"
                      value={formatNaira((detail as { fanectoFee: number }).fanectoFee)}
                      mono
                    />
                  </>
                ) : null}
                {detail.kind === "inspection" ? (
                  <p className="text-xs text-muted-foreground">
                    Inspection payments do not include the 5% rental fee.
                  </p>
                ) : null}
                {detail.kind === "roommate" ? (
                  <p className="text-xs text-muted-foreground">
                    Roommate connection fee only — not a guarantee of acceptance.
                  </p>
                ) : null}
                <DetailRow label="Status" value={detail.status.replace(/_/g, " ")} />
              </dl>
              <p className="text-xs text-muted-foreground">
                Payment record from Fanecto — not a bank-confirmed receipt.
              </p>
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
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-[11px]">
        {label}
      </p>
      <p className="mt-1 truncate text-base font-semibold tabular-nums tracking-tight sm:text-xl">
        {value}
      </p>
      <p className="mt-0.5 text-[10px] text-muted-foreground sm:text-xs">{hint}</p>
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
        "rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors",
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
