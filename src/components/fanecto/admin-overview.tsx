import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, LifeBuoy, ShieldPlus, Wallet } from "lucide-react";
import { getOverview } from "@/api/services/admin";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { KpiCard } from "@/components/fanecto/admin/kpi";
import { formatAdminDateTime } from "@/lib/fanecto/admin-display";
import { type AdminRange } from "@/lib/fanecto/admin-format";
import { ADMIN_ROUTES } from "@/lib/fanecto/admin-links";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";
import { cn } from "@/lib/utils";

export function AdminOverviewPage() {
  const [range, setRange] = useState<AdminRange>("30d");
  const query = useAdminQuery(() => getOverview(range), [range]);
  const data = query.data;

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title="Overview"
        description="Platform health, money movement and the work that needs a decision."
        range={range}
        onRangeChange={setRange}
        onRefresh={query.refresh}
        refreshing={query.loading}
      />
      {query.loading && !data ? <AdminSkeleton /> : null}
      {query.error && !data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}
      {data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <KpiCard label="Users" kpi={data.kpis.users} to={ADMIN_ROUTES.users} />
            <KpiCard label="Properties" kpi={data.kpis.properties} to={ADMIN_ROUTES.properties} />
            <KpiCard label="Inspections" kpi={data.kpis.inspections} to={ADMIN_ROUTES.inspections} />
            <KpiCard label="Transactions" kpi={data.kpis.transactions} to={ADMIN_ROUTES.payments} />
            <KpiCard label="Total sales" kpi={data.kpis.totalSales} money to={ADMIN_ROUTES.revenue} />
            <KpiCard label="Net profit" kpi={data.kpis.netProfit} money to={ADMIN_ROUTES.revenue} />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
            <AdminCard>
              <h2 className="mb-3 text-lg font-semibold">Needs attention</h2>
              {data.needsAttention.length ? (
                <ul className="divide-y divide-ops-foreground/10">
                  {data.needsAttention.map((item) => (
                    <li key={item.key}>
                      <Link
                        to={item.href as never}
                        className="flex items-center justify-between gap-3 py-3 transition-colors hover:text-red-200"
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "size-2 rounded-full",
                              item.severity === "danger" && "bg-red-400",
                              item.severity === "warning" && "bg-amber-400",
                              item.severity === "info" && "bg-sky-400",
                            )}
                          />
                          {item.label}
                        </span>
                        <span className="flex items-center gap-2 font-semibold tabular-nums">
                          {item.count}
                          <ArrowUpRight className="size-4 opacity-60" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <AdminEmpty
                  title="All clear"
                  body="No queues are waiting on an admin decision right now."
                />
              )}
            </AdminCard>

            <AdminCard>
              <h2 className="mb-3 text-lg font-semibold">Quick actions</h2>
              <div className="grid gap-2">
                {[
                  [ADMIN_ROUTES.roles, "Create admin", ShieldPlus],
                  [ADMIN_ROUTES.support, "Reply to support", LifeBuoy],
                  [ADMIN_ROUTES.revenue, "View revenue", Wallet],
                ].map(([to, label, Icon]) => (
                  <Link
                    key={String(to)}
                    to={to as never}
                    className="flex items-center justify-between rounded-xl border border-ops-foreground/10 px-3 py-3 transition-colors hover:bg-ops-foreground/10"
                  >
                    <span className="flex items-center gap-2">
                      <Icon className="size-4 text-primary" />
                      {label as string}
                    </span>
                    <ArrowUpRight className="size-4 opacity-60" />
                  </Link>
                ))}
              </div>
            </AdminCard>
          </div>

          <AdminCard>
            <h2 className="mb-3 text-lg font-semibold">Recent activity</h2>
            {data.recentActivity.length ? (
              <ul className="divide-y divide-ops-foreground/10">
                {data.recentActivity.map((item) => {
                  const href = item.href;
                  const content = (
                    <>
                      <div>
                        <p className="font-medium">{item.title}</p>
                        {item.subtitle ? (
                          <p className="text-sm text-ops-foreground/60">{item.subtitle}</p>
                        ) : null}
                      </div>
                      <time className="text-xs text-ops-foreground/50">
                        {formatAdminDateTime(item.createdAt)}
                      </time>
                    </>
                  );
                  return (
                    <li key={item.id} className="py-3">
                      {href ? (
                        <Link
                          to={href as never}
                          className="flex items-start justify-between gap-3 hover:text-red-200"
                        >
                          {content}
                        </Link>
                      ) : (
                        <div className="flex items-start justify-between gap-3">{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <AdminEmpty
                title="No recent activity"
                body="Signups, listings, payments and support events will land here."
              />
            )}
          </AdminCard>
        </>
      ) : null}
    </div>
  );
}
