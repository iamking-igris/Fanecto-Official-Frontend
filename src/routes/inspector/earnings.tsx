import { useSandboxAccount } from "@/components/fanecto/payout-settings";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

import { EmptyState } from "@/components/fanecto/empty-state";
import { PageHeader } from "@/components/fanecto/page-header";
import { StatCard } from "@/components/fanecto/kit";
import { RoleGate } from "@/components/layout/role-gate";

import { formatDate, formatNaira } from "@/lib/fanecto/format";
import {
  selectInspectorEarnings,
  sumInspectorShare,
  type EarningRecord,
} from "@/lib/fanecto/inspection-earnings";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/inspector/earnings")({
  component: () => (
    <RoleGate allow={["inspector"]}>
      <View />
    </RoleGate>
  ),
});

type Tab = "all" | "pending" | "eligible" | "processing" | "paid" | "failed";

function View() {
  const user = useCurrentFanectoUser();
  const inspections = useFanecto((s) => s.inspections);
  const payments = useFanecto((s) => s.payments);
  const quotes = useFanecto((s) => s.inspectionQuotes);
  const payouts = useFanecto((s) => s.payouts);
  const properties = useFanecto((s) => s.properties);
  const hasAccount = useSandboxAccount();
  useEffect(() => {
    const s = useFanecto.getState();
    void s.loadPayments({ force: true });
    void s.loadInspections({ force: true });
  }, [user?.id]);

  const rows = useMemo(() => {
    if (!user) return [] as EarningRecord[];
    return selectInspectorEarnings(
      { inspections, payments, inspectionQuotes: quotes, payouts, properties },
      user.id,
    );
  }, [user, inspections, payments, quotes, payouts, properties]);

  const [tab, setTab] = useState<Tab>("all");
  const visible =
    tab === "all" ? rows.filter((r) => r.bucket !== "excluded") : rows.filter((r) => r.bucket === tab);

  const liveRows = rows.filter(r => !r.test);
  const testRows = rows.filter(r => r.test);
  const eligibleTotal = sumInspectorShare(liveRows, ["eligible"]);
  const processingTotal = sumInspectorShare(liveRows, ["processing"]);
  const paidTotal = sumInspectorShare(liveRows, ["paid"]);
  const failedTotal = sumInspectorShare(liveRows, ["failed"]);
  const pendingTotal = sumInspectorShare(liveRows, ["pending"]);

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Money"
        title="Earnings"
        description="Eligible means your report is submitted. It isn't a bank transfer."
      />

      {!hasAccount ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Add payout details to receive eligible earnings.{" "}
          <Link to={"/inspector/payouts" as "/settings"} className="font-medium underline underline-offset-2">
            Add payout account
          </Link>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Eligible" value={formatNaira(eligibleTotal)} />
        <StatCard label="Processing" value={formatNaira(processingTotal)} />
        <StatCard label="Paid out" value={formatNaira(paidTotal)} />
        <StatCard label="Needs attention" value={formatNaira(failedTotal)} />
      </div>
      <p className="text-xs text-muted-foreground">
        Pending (awaiting report): {formatNaira(pendingTotal)}
      </p>

      {testRows.length > 0 && <div className="rounded-xl border border-dashed p-4 text-sm"><strong>Test earnings</strong><p>Eligible: {formatNaira(sumInspectorShare(testRows, ["eligible"]))} · Paid out: {formatNaira(sumInspectorShare(testRows, ["paid"]))}</p><p className="text-xs text-muted-foreground">Excluded from live earnings.</p></div>}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["all", "All"],
            ["pending", "Pending"],
            ["eligible", "Eligible"],
            ["processing", "Processing"],
            ["paid", "Paid"],
            ["failed", "Failed"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium",
              tab === id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="Nothing in this bucket yet."
          body="Eligible jobs appear after you submit a report."
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((r) => (
            <li key={r.inspectionId} className="surface space-y-2 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{r.propertyTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.test ? "Test · " : ""}{formatDate(r.date)} · {r.reference} · {r.bucket}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums">{formatNaira(r.inspectorShare)}</p>
              </div>
              <details className="text-xs text-muted-foreground">
                <summary className="cursor-pointer">Breakdown</summary>
                <div className="mt-1 space-y-0.5">
                  <p>Total paid by client: {formatNaira(r.totalPayable)}</p>
                  <p>Fanecto fee: {formatNaira(r.fanectoShare)}</p>
                  <p>Your earnings: {formatNaira(r.inspectorShare)}</p>
                  <p>{r.feeBasisNote}</p>
                </div>
              </details>
              <Link className="text-sm underline" to={"/inspector/payouts" as never}>View payout history</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

