import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { getRevenue } from "@/api/services/admin";
import { PersonChip } from "@/components/fanecto/admin-record-card";
import { AdminAreaChart, AdminBarChart } from "@/components/fanecto/admin/charts";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { formatAdminDateTime, humanizeKind, humanizeProvider, humanizeStatus } from "@/lib/fanecto/admin-display";
import {
  downloadCsv,
  formatAdminCount,
  formatAdminDelta,
  formatAdminMoney,
  formatAdminPercent,
  toCsv,
  type AdminRange,
} from "@/lib/fanecto/admin-format";
import { adminUserHref } from "@/lib/fanecto/admin-links";
import { periodChange } from "@/lib/fanecto/admin-metrics";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";

function Headline({
  label,
  value,
  previous,
  money = true,
  percent = false,
}: {
  label: string;
  value: number;
  previous?: number;
  money?: boolean;
  percent?: boolean;
}) {
  const change = previous == null ? null : periodChange(value, previous);
  return (
    <AdminCard>
      <p className="text-sm text-ops-foreground/65">{label}</p>
      <strong className="mt-2 block text-2xl tabular-nums">
        {percent
          ? formatAdminPercent(value, 2)
          : money
            ? formatAdminMoney(value)
            : formatAdminCount(value)}
      </strong>
      {change ? (
        <p className="mt-2 text-xs text-ops-foreground/55">
          {formatAdminDelta(change.delta, change.deltaPct)} vs previous period
        </p>
      ) : null}
    </AdminCard>
  );
}

export function AdminRevenuePage() {
  const [range, setRange] = useState<AdminRange>("30d");
  const [includeTest, setIncludeTest] = useState(true);
  const query = useAdminQuery(() => getRevenue(range, includeTest), [range, includeTest]);
  const data = query.data;

  const csv = useMemo(() => {
    if (!data) return "";
    return toCsv(
      data.recentTransactions.map((row) => ({
        id: row.id,
        title: row.title,
        amount: row.amount,
        fee: row.fee,
        kind: row.kind,
        status: row.status,
        provider: row.provider,
        test: row.isTest ? "yes" : "no",
        payer: row.payer?.name ?? "",
        created_at: row.createdAt,
      })),
      [
        { key: "id", header: "ID" },
        { key: "title", header: "Title" },
        { key: "amount", header: "Amount (NGN)" },
        { key: "fee", header: "Fee (NGN)" },
        { key: "kind", header: "Kind" },
        { key: "status", header: "Status" },
        { key: "provider", header: "Provider" },
        { key: "test", header: "Test" },
        { key: "payer", header: "Payer" },
        { key: "created_at", header: "Created" },
      ],
    );
  }, [data]);

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title="Revenue"
        description="Total sales, platform fees and net profit for the selected range."
        range={range}
        onRangeChange={setRange}
        onRefresh={query.refresh}
        refreshing={query.loading}
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-ops-foreground/15 bg-transparent text-ops-foreground hover:bg-ops-foreground/10"
            disabled={!csv}
            onClick={() => {
              downloadCsv(`fanecto-revenue-${range}.csv`, csv);
              toast.success("Revenue CSV downloaded");
            }}
          >
            <Download className="size-4" />
            Export CSV
          </Button>
        }
      />
      <AdminCard className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">Test mode payments</p>
          <p className="text-sm text-ops-foreground/65">
            Include sandbox providers
            {data?.testProviders.length ? ` (${data.testProviders.join(", ")})` : ""}. Turn
            this off to see live captured payments only.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={includeTest} onCheckedChange={setIncludeTest} />
          {includeTest ? "Including test" : "Live only"}
        </label>
      </AdminCard>
      {query.loading && !data ? <AdminSkeleton /> : null}
      {query.error && !data ? (
        <AdminError message={query.error} onRetry={query.refresh} />
      ) : null}
      {data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Headline
              label="Total sales"
              value={data.summary.totalSales}
              previous={data.previous.totalSales}
            />
            <Headline
              label="Platform fees"
              value={data.summary.platformFees}
              previous={data.previous.platformFees}
            />
            <Headline
              label="Net profit"
              value={data.summary.netProfit}
              previous={data.previous.netProfit}
            />
            <Headline label="Refunds" value={data.summary.refundsTotal} />
            <Headline label="Payouts paid" value={data.summary.payoutsPaid} />
            <Headline label="Payouts pending" value={data.summary.payoutsPending} />
            <Headline label="Average order value" value={data.summary.averageOrderValue} />
            <Headline label="Take rate" value={data.summary.takeRatePct} money={false} percent />
          </div>
          <p className="text-xs text-ops-foreground/55">
            Total sales are captured payment amounts. Platform fees are Fanecto’s gross
            revenue. Net profit is platform fees minus fees lost to refunds.
          </p>
          <AdminAreaChart
            title="Revenue over time"
            data={data.timeseries}
            series={[
              { key: "sales", label: "Sales", color: "#f4f0ea" },
              { key: "fees", label: "Fees", color: "#a1112b" },
              { key: "netProfit", label: "Net profit", color: "#2f6b4f" },
            ]}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <AdminBarChart
              title="Sales by kind"
              xKey="label"
              data={data.byKind.map((row) => ({
                label: row.label || humanizeKind(row.kind),
                sales: row.sales,
                fees: row.fees,
              }))}
              bars={[
                { key: "sales", label: "Sales" },
                { key: "fees", label: "Fees", color: "#f4f0ea" },
              ]}
            />
            <AdminBarChart
              title="Amount by status"
              xKey="label"
              data={data.byStatus.map((row) => ({
                label: row.label || humanizeStatus(row.status),
                amount: row.amount,
              }))}
              bars={[{ key: "amount", label: "Amount" }]}
            />
          </div>
          <AdminCard>
            <h2 className="mb-3 text-lg font-semibold">Recent transactions</h2>
            {data.recentTransactions.length ? (
              <ul className="space-y-3">
                {data.recentTransactions.map((row) => (
                  <li
                    key={row.id}
                    className="rounded-xl border border-ops-foreground/10 p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{row.title}</p>
                        <p className="text-xs text-ops-foreground/55">
                          {humanizeKind(row.kind)} · {humanizeStatus(row.status)} ·{" "}
                          {humanizeProvider(row.provider)}
                          {row.isTest ? " · Test" : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold tabular-nums">
                          {formatAdminMoney(row.amount)}
                        </p>
                        <p className="text-xs text-ops-foreground/55">
                          Fee {formatAdminMoney(row.fee)}
                        </p>
                      </div>
                    </div>
                    {row.payer ? (
                      <div className="mt-3">
                        {adminUserHref(row.payer.id) ? (
                          <Link to={adminUserHref(row.payer.id) as never}>
                            <PersonChip
                              person={{
                                id: row.payer.id,
                                name: row.payer.name,
                                email: null,
                                role: row.payer.role,
                                avatar_url: null,
                              }}
                              label="Payer"
                            />
                          </Link>
                        ) : (
                          <PersonChip
                            person={{
                              id: row.payer.id,
                              name: row.payer.name,
                              email: null,
                              role: row.payer.role,
                              avatar_url: null,
                            }}
                            label="Payer"
                          />
                        )}
                      </div>
                    ) : null}
                    <p className="mt-2 text-xs text-ops-foreground/50">
                      {formatAdminDateTime(row.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <AdminEmpty
                title="No transactions in this view"
                body="Captured payments will appear here once they land."
              />
            )}
          </AdminCard>
        </>
      ) : null}
    </div>
  );
}
