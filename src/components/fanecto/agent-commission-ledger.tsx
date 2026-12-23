import { useEffect, useState } from "react";
import { getMyPayouts } from "@/api/services/payouts";
import { Button } from "@/components/ui/button";
import { formatNaira } from "@/lib/fanecto/format";
import {
  mapAgentPayoutLedger,
  payoutStatusLabel,
  type AgentPayoutLedger,
} from "@/lib/fanecto/agent-payouts";
import { useCurrentFanectoUser } from "@/lib/fanecto/store";

export function AgentCommissionLedger() {
  const user = useCurrentFanectoUser();
  const [data, setData] = useState<AgentPayoutLedger | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (user?.role !== "agent") return;
    let active = true;
    setLoading(true);
    setError("");
    getMyPayouts()
      .then((row) => {
        if (!active) return;
        setData(mapAgentPayoutLedger(row));
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Could not load commission payouts.");
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id, user?.role, attempt]);

  if (user?.role !== "agent") return null;

  return (
    <section className="space-y-4 rounded-2xl border bg-card p-4 text-card-foreground sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Commission ledger</h2>
          <p className="text-sm text-muted-foreground">
            Track earned commission, payouts waiting for approval, and amounts already paid out.
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => setAttempt((n) => n + 1)}>
          Refresh
        </Button>
      </div>
      {loading && !data ? <p role="status">Loading commission ledger…</p> : null}
      {error ? (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => setAttempt((n) => n + 1)}>
            Retry
          </Button>
        </div>
      ) : null}
      {data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Total commission earned" value={formatNaira(data.total_commission_earned)} />
            <Stat label="Pending payouts" value={formatNaira(data.pending_payout_total)} />
            <Stat label="Paid out" value={formatNaira(data.paid_out_total)} />
          </div>
          <div className="space-y-2">
            <h3 className="font-medium">Pending payouts</h3>
            {data.pending_payouts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No payouts waiting for admin approval.</p>
            ) : (
              <ul className="space-y-2">
                {data.pending_payouts.map((row) => (
                  <li key={row.reference || row.payment_id} className="rounded-xl border px-3 py-2 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium">{row.property_title}</p>
                      <StatusBadge status={row.status} />
                    </div>
                    <p className="tabular-nums">{formatNaira(row.amount)}</p>
                    <p className="break-all text-xs text-muted-foreground">{row.reference}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="space-y-2">
            <h3 className="font-medium">Commission by rental</h3>
            {data.commission_ledger.length === 0 ? (
              <p className="text-sm text-muted-foreground">Completed rent payments with your commission will appear here.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[32rem] text-left text-sm">
                  <thead className="text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3 font-medium">Property</th>
                      <th className="py-2 pr-3 font-medium">Rent</th>
                      <th className="py-2 pr-3 font-medium">Commission</th>
                      <th className="py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.commission_ledger.map((row) => (
                      <tr key={row.payment_id || row.rental_id} className="border-t">
                        <td className="py-2 pr-3">{row.property_title}</td>
                        <td className="py-2 pr-3 tabular-nums">{formatNaira(row.rent_amount)}</td>
                        <td className="py-2 pr-3 tabular-nums">{formatNaira(row.agent_commission)}</td>
                        <td className="py-2">
                          <StatusBadge status={row.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-secondary/50 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl tabular-nums">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium capitalize">
      {payoutStatusLabel(status)}
    </span>
  );
}
