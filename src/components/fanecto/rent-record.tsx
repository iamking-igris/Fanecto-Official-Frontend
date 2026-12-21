import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Download, FileText, House, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import {
  payRentRequest,
  respondRent,
  verifyCheckout,
} from "@/api/services/payments";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatNaira as money } from "@/lib/fanecto/format";
import { termProgress, rentDay, rentTermLabel } from "@/lib/fanecto/rent-schedule";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import type { PaymentRequest as Rent } from "@/lib/fanecto/types";
import { Pair, RequestRent, refreshRent } from "./rent-request";
import { Loading } from "./loading";

const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const instant = (iso: string) =>
  /[Z]|[+-]\d\d:\d\d$/.test(iso) ? iso : iso + "Z";
const time = (iso: string) =>
  new Date(instant(iso)).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " WAT";
export const outstanding = (r: Rent) =>
  r.status === "awaiting_acceptance" || r.status === "awaiting_payment";
const labels: Record<Rent["status"], string> = {
  awaiting_acceptance: "Awaiting acceptance",
  awaiting_payment: "Awaiting payment",
  declined: "Declined",
  cancelled: "Withdrawn",
  superseded: "Reissue required",
  expired: "Expired",
  refunded: "Refunded",
  review_required: "Payment under review",
  paid: "Paid",
};

export function useRentFeed(enabled = true, signal = "") {
  const user = useCurrentFanectoUser();
  useEffect(() => {
    if (!enabled || !user) return;
    const reload = () => {
      if (document.visibilityState === "visible") refreshRent();
    };
    reload();
    document.addEventListener("visibilitychange", reload);
    const interval = window.setInterval(reload, 60000);
    return () => {
      document.removeEventListener("visibilitychange", reload);
      window.clearInterval(interval);
    };
  }, [enabled, user?.id, signal]);
}

async function verify(reference: string) {
  const result = await verifyCheckout(reference);
  if (result.status === "pending")
    toast.message("Not yet confirmed. Check again before paying.");
  else if (result.status === "review_required")
    toast.warning("Payment under review. Do not pay again.");
  else if (["paid", "captured", "settlement_pending", "settled"].includes(result.status))
    toast.success(result.provider === "mock" || result.provider === "paystack_test" ? "Test payment confirmed" : "Payment confirmed");
  else toast.message("Payment status: " + result.status);
  refreshRent(undefined, true);
  const store = useFanecto.getState();
  void store.loadInspections({ force: true });
  void store.loadConnections({ force: true });
  void store.loadConversations({ force: true });
}
export function PaymentReturn() {
  useEffect(() => {
    const url = new URL(window.location.href);
    const ref = url.searchParams.get("reference");
    if (!ref || !/^(rent(?:-test|-live)?|insp|rm)-[a-f0-9-]{32,36}$/.test(ref)) return;
    void verify(ref).then(() => {
      url.searchParams.delete("reference");
      url.searchParams.delete("trxref");
      window.history.replaceState(window.history.state, "", url);
    }).catch(() =>
      toast.error(
        "Confirmation unavailable. Use Check payment in your agreement.",
      ),
    );
  }, []);
  return null;
}

function download(r: Rent, receipt: boolean) {
  const lines = [
    (r.test ? "TEST · NO REAL FUNDS · " : "") +
      "Fanecto — " +
      (receipt ? "Rent receipt" : "Rental agreement"),
    "Agreement: " + r.id,
    "Home: " + r.propertyTitle + " (" + r.propertyId + ")",
    "Provider: " + r.providerName,
    "Tenant: " + r.tenantName,
    "Issued: " + time(r.createdAt),
    "Accepted: " + (r.acceptedAt ? time(r.acceptedAt) : "Not accepted"),
    "Rental term: " + r.periodStart + " to " + r.periodEnd + " (expires)",
    "Duration: " + rentTermLabel(r.periodStart, r.periodEnd),
    "Payment due: " + r.dueDate,
    "Rent: " + money(r.annualRent),
    "Refundable caution deposit: " + money(r.deposit),
    ...(r.totalPayable > r.annualRent + r.deposit ? ["Fanecto fee (5%): " + money(r.fanectoFee)] : []),
    "Total: " + money(r.totalPayable),
    "Status: " + labels[r.status],
    ...(receipt
      ? [
          "Payment: " + r.paymentId,
          "Reference: " + r.reference,
          "Paid: " + time(r.paidAt!),
        ]
      : ["Additional terms:", r.notes || "None"]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }),
  );
  a.download =
    "Fanecto-" + (receipt ? "receipt-" : "agreement-") + r.id + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function Review({
  r,
  provider,
  close,
}: {
  r: Rent;
  provider: boolean;
  close: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!r.reservedUntil) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [r.reservedUntil]);
  const seconds = r.reservedUntil
    ? Math.max(
        0,
        Math.ceil((Date.parse(instant(r.reservedUntil)) - now) / 1000),
      )
    : 0;
  const pending = outstanding(r);
  const started = !!r.reference;
  const needsAccept = !r.acceptedAt || (!seconds && !started);
  const disabled = r.checkoutMode === "disabled";
  const test = r.checkoutMode === "mock" || r.checkoutMode === "paystack_test";
  async function act(action: "pay" | "decline" | "withdraw" | "check") {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (action === "check" && r.reference) await verify(r.reference);
      else if (action === "decline" || action === "withdraw") {
        await respondRent(r.id, action);
        toast.success(
          action === "withdraw" ? "Request withdrawn" : "Request declined",
        );
      } else {
        if (needsAccept) await respondRent(r.id, "accept");
        const result = await payRentRequest(r.id);
        if (result.checkout_url) {
          const url = new URL(result.checkout_url);
          if (url.origin !== "https://checkout.paystack.com")
            throw new Error("Invalid checkout URL");
          window.location.assign(url.href);
          return;
        }
        if (result.status !== "captured")
          throw new Error("Awaiting payment confirmation.");
        toast.success(
          result.provider === "mock"
            ? "Test payment recorded. No money moved."
            : "Payment confirmed",
        );
      }
      close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update request.");
    } finally {
      refreshRent(r.conversationId, action === "pay" || action === "check");
      setBusy(false);
    }
  }
  return (
    <DialogContent className="max-h-[92dvh] overflow-y-auto p-4 sm:p-6 [overflow-wrap:anywhere]">
      <DialogHeader>
        <DialogTitle>Rental agreement</DialogTitle>
        <DialogDescription>
          {r.propertyTitle} · {r.test ? "Test · " : ""}
          {labels[r.status]}
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-2">
        <Pair label="Provider" value={r.providerName || "—"} />
        <Pair label="Tenant" value={r.tenantName || "—"} />
        <Pair label="Tenancy starts" value={day(r.periodStart)} />
        <Pair label="Expires" value={day(r.periodEnd)} />
        {r.months && <Pair label="Duration" value={rentTermLabel(r.periodStart, r.periodEnd)} />}
        <Pair label="Payment due" value={day(r.dueDate)} />
        {r.acceptedAt && <Pair label="Accepted" value={time(r.acceptedAt)} />}
      </div>
      <div className="space-y-2 rounded-xl bg-secondary/60 p-4">
        <Pair label="Rent" value={money(r.annualRent)} />
        {!!r.deposit && (
          <Pair label="Refundable deposit" value={money(r.deposit)} />
        )}
        {r.totalPayable > r.annualRent + r.deposit && <Pair label="Fanecto fee (5%)" value={money(r.fanectoFee)} />}
        <div className="border-t pt-2">
          <Pair
            label={r.status === "paid" ? "Total paid" : "Total payable"}
            value={money(r.totalPayable)}
          />
        </div>
        {provider && r.netRent != null && (
          <>
            {r.netRent < r.annualRent && <Pair label="Fee deducted (previous terms)" value={"−" + money(r.fanectoFee)} />}
            <Pair label="Net rent" value={money(r.netRent)} />
          </>
        )}
      </div>
      <div className="space-y-1 text-sm">
        <strong>Additional terms</strong>
        <p className="whitespace-pre-wrap text-muted-foreground">
          {r.notes || "None"}
        </p>
      </div>
      {r.status === "review_required" && (
        <p role="alert">
          Your payment needs review. A tenancy has not been confirmed. Contact
          support with reference {r.reference}. Do not pay again.
        </p>
      )}
      {r.paidAt && (
        <Pair
          label="Payment reference"
          value={r.reference || r.paymentId || "—"}
        />
      )}
      {r.months && (
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => download(r, false)}
          >
            <Download />
            Agreement
          </Button>
          {r.status === "paid" && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => download(r, true)}
            >
              <Download />
              Receipt
            </Button>
          )}
        </div>
      )}
      {pending && seconds > 0 && (
        <p className="text-sm font-medium text-primary">
          Reserved for {Math.floor(seconds / 60)}:
          {String(seconds % 60).padStart(2, "0")}
        </p>
      )}
      {!provider && pending && (
        <>
          {disabled ? (
            <p className="text-sm text-muted-foreground">
              Online rent checkout is not available yet.
            </p>
          ) : test ? (
            <p className="rounded-lg bg-amber-100 p-3 text-sm text-amber-950">
              Test checkout only. No real money will move.
            </p>
          ) : null}
          {!disabled && needsAccept && !r.renewalOf && (
            <p className="text-xs text-muted-foreground">
              Accepting reserves a unit for 15 minutes. Finish checkout before
              the reservation ends.
            </p>
          )}
          {!disabled && needsAccept && (
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 accent-primary"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />
              I accept the dates, charges and terms of this rental agreement.
            </label>
          )}
          {started && !seconds && (
            <p className="text-sm">
              Reservation ended. Check your payment before requesting a new
              agreement.
            </p>
          )}
          {(!started || seconds > 0) && (
            <Button
              disabled={disabled || busy || (needsAccept && !consent)}
              onClick={() => void act("pay")}
            >
              {busy
                ? "Please wait…"
                : started
                  ? "Resume checkout"
                  : (test ? "Test pay now · " : "Pay now · ") +
                    money(r.totalPayable)}
            </Button>
          )}
        </>
      )}
      {!provider && started && r.status !== "paid" && !r.paymentId && (
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => void act("check")}
        >
          Check payment
        </Button>
      )}
      {pending && (
        <Button
          variant="ghost"
          disabled={busy || (seconds > 0 && (provider || started))}
          onClick={() => void act(provider ? "withdraw" : "decline")}
        >
          {provider ? "Withdraw request" : "Decline request"}
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </DialogContent>
  );
}

export function RentCard({ r, chat = false }: { r: Rent; chat?: boolean }) {
  const user = useCurrentFanectoUser();
  const provider = r.fromUserId === user?.id;
  const [open, setOpen] = useState(false);
  const paid = r.status === "paid";
  const schedule = paid && !!r.months;
  const { remaining, untilStart, percent } = termProgress(
    r.periodStart,
    r.periodEnd,
  );
  const renewed = useFanecto((s) =>
    s.paymentRequests.some(
      (other) =>
        other.renewalOf === r.id &&
        (other.status === "paid" || outstanding(other)),
    ),
  );
  const link =
    user?.role === "agent"
      ? "/agent/messages"
      : provider
        ? "/landlord/messages"
        : "/messages";
  const label = schedule
    ? untilStart > 0
      ? "Upcoming"
      : remaining > 0
        ? "Active tenancy"
        : "Expired tenancy"
    : labels[r.status];
  return (
    <section className="w-full min-w-0 space-y-3 rounded-2xl border bg-card p-4 text-foreground shadow-sm [overflow-wrap:anywhere]">
      <div className="flex items-start gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          {schedule ? (
            <House className="size-5" />
          ) : (
            <FileText className="size-5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-primary">
            {r.test ? "Test · " : ""}
            {label}
          </p>
          <h3 className="font-semibold leading-snug">
            {r.propertyTitle || "Rental payment"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {provider ? r.tenantName : r.providerName}
            {r.renewalOf ? " · Renewal" : ""}
          </p>
        </div>
      </div>
      {r.months && (
        <p className="text-sm text-muted-foreground">
          {day(r.periodStart)} – {day(r.periodEnd)} · {rentTermLabel(r.periodStart, r.periodEnd)}
        </p>
      )}
      {schedule && !chat && remaining > 0 && (
        <div className="space-y-2 rounded-xl bg-secondary/50 p-3">
          <p className="font-medium">
            {untilStart > 0
              ? "Starts in " + untilStart + " days"
              : remaining + " days remaining"}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: percent + "%" }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Paid in full · Expires {day(r.periodEnd)}
          </p>
        </div>
      )}
      <div className="space-y-1.5 border-t pt-3">
        {outstanding(r) && <Pair label="Due" value={day(r.dueDate)} />}
        <Pair label="Rent" value={money(r.annualRent)} />
        {!!r.deposit && <Pair label="Refundable deposit" value={money(r.deposit)} />}
        {r.totalPayable > r.annualRent + r.deposit && <Pair label="Fanecto fee (5%)" value={money(r.fanectoFee)} />}
        <Pair
          label={paid ? "Total paid" : "Total"}
          value={money(r.totalPayable)}
        />
        {provider && r.netRent != null && r.months && (
          <Pair label="Net rent" value={money(r.netRent)} />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <Button
            className="max-w-full flex-auto"
            size="sm"
            variant={outstanding(r) && !provider ? "default" : "outline"}
            onClick={() => setOpen(true)}
          >
            {paid
              ? "Agreement & receipt"
              : outstanding(r)
                ? "Review agreement"
                : "View details"}
          </Button>
          {open && (
            <Review r={r} provider={provider} close={() => setOpen(false)} />
          )}
        </Dialog>
        {!chat && r.conversationId && (
          <Button variant="secondary" size="sm" asChild>
            <Link to={link} search={{ c: r.conversationId }}>
              <MessageSquare />
              Chat
            </Link>
          </Button>
        )}
        {!provider && schedule && !chat && (
          <Button variant="ghost" size="sm" asChild>
            <Link
              to="/people/$id"
              params={{ id: r.fromUserId }}
              search={{ from: "/payments" }}
            >
              Profile & reviews
            </Link>
          </Button>
        )}
        {provider &&
          schedule &&
          !chat &&
          !renewed &&
          remaining > 0 &&
          untilStart <= 0 &&
          r.conversationId && (
            <RequestRent
              propertyId={r.propertyId}
              tenantId={r.toUserId}
              tenant={r.tenantName || "Tenant"}
              chatId={r.conversationId}
              renew={r}
            />
          )}
      </div>
    </section>
  );
}

export function ChatRent({ id, chatId }: { id: string; chatId: string }) {
  const r = useFanecto((s) =>
    s.paymentRequests.find(
      (item) => item.id === id && item.conversationId === chatId,
    ),
  );
  const loader = useFanecto((s) => s.loaders.rentRequests);
  if (!r)
    return loader.loaded && !loader.error ? null : loader.loading ? (
      <Loading kind="thread" />
    ) : (
      <Button variant="outline" onClick={() => refreshRent()}>
        Reload rent request
      </Button>
    );
  return <RentCard r={r} chat />;
}

export function RentSchedule({ dashboard = false }: { dashboard?: boolean }) {
  const user = useCurrentFanectoUser();
  const provider = user?.role === "landlord" || user?.role === "agent";
  const loader = useFanecto((s) => s.loaders.rentRequests);
  const rows = useFanecto((s) =>
    s.paymentRequests.filter((r) =>
      provider ? r.fromUserId === user?.id : r.toUserId === user?.id,
    ),
  );
  const list = rows.filter(
    (r) =>
      provider ||
      (dashboard
        ? outstanding(r) ||
          (r.status === "paid" && r.months && r.periodEnd > rentDay())
        : !outstanding(r)),
  );
  const actual = rows.filter((r) => !r.test && r.status === "paid");
  const testPaid = rows.filter((r) => r.test && r.status === "paid");
  const ordinaryList = list.filter((r) => !r.test);
  const testList = list.filter((r) => r.test);
  if (loader.error && !rows.length)
    return (
      <Button variant="outline" onClick={() => refreshRent()}>
        Retry rental records
      </Button>
    );
  if (!loader.loaded && !rows.length) return <Loading />;
  if (dashboard && !list.length) return null;
  return (
    <section className="space-y-3">
      <h2 className="font-display text-2xl">
        {provider
          ? "Rental records"
          : dashboard
            ? "My rentals"
            : "Rent schedule & records"}
      </h2>
      {provider && (
        <div className="grid gap-2 rounded-2xl border bg-card p-4">
          <Pair
            label="Rent collected"
            value={money(actual.reduce((a, r) => a + r.annualRent, 0))}
          />
          <Pair
            label="Fees paid by tenants"
            value={money(actual.reduce((a, r) => a + Math.max(0, r.totalPayable - r.annualRent - r.deposit), 0))}
          />
          <Pair
            label="Net rent"
            value={money(actual.reduce((a, r) => a + (r.netRent ?? 0), 0))}
          />
          <p className="text-xs text-muted-foreground">
            Excludes deposits and test payments. Collection does not confirm
            payout.
          </p>
        </div>
      )}
      {provider && testPaid.length > 0 && (
        <div className="grid gap-2 rounded-2xl border border-dashed bg-card p-4">
          <h3 className="font-semibold">Test payments</h3>
          <Pair label="Test rent collected" value={money(testPaid.reduce((a, r) => a + r.annualRent, 0))} />
          <Pair label="Test fees" value={money(testPaid.reduce((a, r) => a + Math.max(0, r.totalPayable - r.annualRent - r.deposit), 0))} />
          <Pair label="Test net rent" value={money(testPaid.reduce((a, r) => a + (r.netRent ?? 0), 0))} />
          <p className="text-xs text-muted-foreground">Excluded from real earnings and payouts.</p>
        </div>
      )}
      {!list.length ? (
        <p className="text-sm text-muted-foreground">
          {provider
            ? "Send a rent request from a property chat."
            : "Your tenancy dates and receipts will appear here after payment."}
        </p>
      ) : ordinaryList.length ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {ordinaryList.map((r) => (
            <RentCard key={r.id} r={r} />
          ))}
        </div>
      ) : null}
      {testList.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold">Test records</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {testList.map((r) => <RentCard key={r.id} r={r} />)}
          </div>
        </div>
      )}
    </section>
  );
}

