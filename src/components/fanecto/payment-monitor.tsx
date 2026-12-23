import { useEffect } from "react";
import { toast } from "sonner";
import { hasAccessToken } from "@/api";
import { verifyCheckout } from "@/api/services/payments";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { isLiveUpdatesConnected } from "@/lib/fanecto/live-updates";

const referencePattern = /^(rent(?:-test|-live)?|insp|rm)-[a-f0-9-]{32,36}$/;
const paid = new Set(["paid", "captured", "settlement_pending", "settled"]);
const finished = new Set([...paid, "review_required", "refunded", "failed", "cancelled", "refund_pending"]);

/** Confirm redirects after session restoration and observe background captures
 * across the application, even when checkout wasn't allowed to redirect. */
export function PaymentMonitor({ ready }: { ready: boolean }) {
  const user = useCurrentFanectoUser();
  const viewer = user?.id;
  const role = user?.role;
  useEffect(() => {
    if (!ready || !viewer || !role || !["student", "seeker", "landlord", "agent", "inspector"].includes(role)) return;
    let active = true;
    let running = false;
    let lastStarted = 0;
    let announced = "";
    let previous: string | undefined;
    const payer = role === "student" || role === "seeker";
    const validSession = () => active && hasAccessToken() && useFanecto.getState().sessionUserId === viewer;

    async function refresh() {
      if (!validSession() || running || document.visibilityState !== "visible" || Date.now() - lastStarted < 2500) return;
      running = true;
      lastStarted = Date.now();
      try {
        let callbackFinished = false;
        const url = new URL(window.location.href);
        const ref = url.searchParams.get("reference") || url.searchParams.get("trxref");
        if (payer && ref && referencePattern.test(ref)) {
          if (announced !== ref) {
            announced = ref;
            toast.message("Checking your payment automatically…");
          }
          try {
            const result = await verifyCheckout(ref);
            if (!validSession()) return;
            if (finished.has(result.status)) {
              callbackFinished = true;
              if (paid.has(result.status)) toast.success("Payment confirmed");
              else if (result.status === "review_required" || result.status === "refund_pending")
                toast.warning("Payment received and under review. Please do not pay again.");
              else toast.message("Payment status: " + result.status.replaceAll("_", " "));
              const current = new URL(window.location.href);
              if ((current.searchParams.get("reference") || current.searchParams.get("trxref")) === ref) {
                current.searchParams.delete("reference");
                current.searchParams.delete("trxref");
                window.history.replaceState(window.history.state, "", current);
              }
            }
          } catch {
            // Keep the return reference until a later successful check.
            // Backend reconciliation also continues independently.
          }
        }
        if (!validSession()) return;
        // Live socket already refreshes collections after mutations. Keep the
        // payment poll for checkout returns, but skip the heavy list waterfall
        // while the tab is receiving live events.
        if (isLiveUpdatesConnected() && !callbackFinished) return;
        const store = useFanecto.getState();
        await Promise.all([
          !store.loaders.payments.loading && store.loadPayments({ force: true }),
          role !== "inspector" && !store.loaders.rentRequests.loading && store.loadRentRequests({ force: true }),
        ]);
        if (!validSession()) return;
        const current = useFanecto.getState();
        const signature = JSON.stringify([
          current.payments.map(p => [p.id, p.status]),
          current.paymentRequests.map(r => [r.id, r.status, r.paymentId]),
        ]);
        if (callbackFinished || signature !== previous) {
          previous = signature;
          await Promise.all([
            current.loadInspections({ force: true }),
            payer && current.loadConnections({ force: true }),
            current.loadConversations({ force: true }),
            current.loadNotifications({ force: true }),
            payer && current.loadProperties({ force: true }),
          ]);
          if (validSession()) window.dispatchEvent(new Event("fanecto:payment-update"));
        }
      } finally {
        running = false;
      }
    }
    const refreshVisible = () => { void refresh(); };
    refreshVisible();
    window.addEventListener("focus", refreshVisible);
    window.addEventListener("pageshow", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    const interval = window.setInterval(refreshVisible, 20000);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshVisible);
      window.removeEventListener("pageshow", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, [ready, viewer, role]);
  return null;
}
