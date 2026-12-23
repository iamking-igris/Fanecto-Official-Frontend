import { Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import {
  deltaTone,
  formatAdminCount,
  formatAdminDelta,
  formatAdminMoney,
} from "@/lib/fanecto/admin-format";
import type { AdminKpi } from "@/lib/fanecto/admin-metrics";
import { cn } from "@/lib/utils";
import { Sparkline } from "./chrome";

export function KpiCard({
  label,
  kpi,
  money,
  to,
}: {
  label: string;
  kpi: AdminKpi;
  money?: boolean;
  to?: string;
}) {
  const tone = deltaTone(kpi.delta, kpi.deltaPct);
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm text-ops-foreground/65">{label}</p>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
            tone === "up" && "bg-success/15 text-emerald-300",
            tone === "down" && "bg-destructive/15 text-red-300",
            tone === "flat" && "bg-ops-foreground/10 text-ops-foreground/60",
          )}
        >
          {tone === "up" ? (
            <ArrowUpRight className="size-3" />
          ) : tone === "down" ? (
            <ArrowDownRight className="size-3" />
          ) : (
            <Minus className="size-3" />
          )}
          {formatAdminDelta(kpi.delta, kpi.deltaPct)}
        </span>
      </div>
      <strong className="mt-3 block text-3xl tabular-nums tracking-tight">
        {money ? formatAdminMoney(kpi.value) : formatAdminCount(kpi.value)}
      </strong>
      <div className="mt-3">
        <Sparkline values={kpi.spark} />
      </div>
    </>
  );
  const className =
    "surface-ops block p-4 transition duration-200 hover:-translate-y-0.5 hover:bg-ops-foreground/[0.08] hover:ring-1 hover:ring-primary/40";
  if (to) {
    return (
      <Link to={to as never} className={className}>
        {body}
      </Link>
    );
  }
  return <div className={className}>{body}</div>;
}
