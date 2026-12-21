import { useEffect, useState } from "react";
import { getCheckoutConfig, type CheckoutConfig } from "@/api/services/payments";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

/** The backend determines actual availability and mode, not a frontend flag. */
export function usePaymentConfig() {
  const viewer = useCurrentFanectoUser()?.id;
  const [state, setState] = useState<{ viewer: string; config: CheckoutConfig }>();
  useEffect(() => {
    if (!viewer) return;
    let active = true;
    void getCheckoutConfig().then(config => { if (active) setState({ viewer, config }); })
      .catch(() => { if (active) setState(undefined); });
    return () => { active = false; };
  }, [viewer]);
  return state?.viewer === viewer ? state?.config : undefined;
}

export function PaymentPendingNotice({ compact = false }: { compact?: boolean }) {
  return <p role="status" className={`rounded-lg border border-dashed bg-card/60 text-sm text-muted-foreground ${compact ? "px-3 py-2" : "px-4 py-3"}`}>
    Online checkout is currently unavailable.
  </p>;
}
