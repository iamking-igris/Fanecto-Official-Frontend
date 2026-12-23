import { useState } from "react";
import { getAnalytics } from "@/api/services/admin";
import {
  AdminBarChart,
  AdminDonutChart,
  AdminLineChart,
  FunnelBars,
} from "@/components/fanecto/admin/charts";
import {
  AdminCard,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminSkeleton,
} from "@/components/fanecto/admin/chrome";
import { formatAdminCount, type AdminRange } from "@/lib/fanecto/admin-format";
import { humanizeRole, humanizeStatus } from "@/lib/fanecto/admin-display";
import { useAdminQuery } from "@/lib/fanecto/use-admin-query";

function donut(map: Record<string, number>, label: (key: string) => string) {
  return Object.entries(map).map(([key, value]) => ({
    name: label(key) || key,
    value,
  }));
}

export function AdminAnalyticsPage() {
  const [range, setRange] = useState<AdminRange>("30d");
  const query = useAdminQuery(() => getAnalytics(range), [range]);
  const data = query.data;

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <AdminPageHeader
        title="Platform Analytics"
        description="Signups, listings, inspections, payments and messages over time."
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
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Users", data.totals.users],
              ["New users", data.totals.newUsers],
              ["Published listings", data.totals.publishedProperties],
              ["Completed inspections", data.totals.completedInspections],
              ["Transactions", data.totals.transactions],
              ["Conversations", data.totals.conversations],
              ["Messages", data.totals.messages],
              ["Properties", data.totals.properties],
            ].map(([label, value]) => (
              <AdminCard key={String(label)}>
                <p className="text-sm text-ops-foreground/65">{label}</p>
                <strong className="mt-2 block text-2xl tabular-nums">
                  {formatAdminCount(value)}
                </strong>
              </AdminCard>
            ))}
          </div>
          <AdminLineChart
            title="Activity over time"
            data={data.timeseries}
            series={[
              { key: "signups", label: "Signups" },
              { key: "listings", label: "Listings" },
              { key: "inspections", label: "Inspections" },
              { key: "payments", label: "Payments" },
              { key: "messages", label: "Messages" },
            ]}
          />
          <div className="grid gap-4 lg:grid-cols-3">
            <AdminDonutChart title="Roles" data={donut(data.breakdowns.roles, humanizeRole)} />
            <AdminDonutChart
              title="Identity verification"
              data={donut(data.breakdowns.verification, humanizeStatus)}
            />
            <AdminDonutChart
              title="Listings"
              data={donut(data.breakdowns.listings, humanizeStatus)}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <AdminBarChart
              title="Inspection statuses"
              xKey="name"
              data={donut(data.breakdowns.inspections, humanizeStatus)}
              bars={[{ key: "value", label: "Inspections" }]}
            />
            <AdminBarChart
              title="Payments by kind"
              xKey="name"
              data={donut(data.breakdowns.paymentsByKind, humanizeStatus)}
              bars={[{ key: "value", label: "Payments" }]}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <FunnelBars
              steps={[
                { label: "Signups", value: data.funnel.signups },
                { label: "Verified", value: data.funnel.verified },
                { label: "Inspections booked", value: data.funnel.inspectionsBooked },
                { label: "Rentals paid", value: data.funnel.rentalsPaid },
              ]}
            />
            <AdminCard>
              <h2 className="mb-3 text-base font-semibold">Top areas</h2>
              {data.topAreas.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[320px] text-left text-sm">
                    <thead className="text-ops-foreground/55">
                      <tr>
                        <th className="py-2 font-medium">Area</th>
                        <th className="py-2 font-medium">Listings</th>
                        <th className="py-2 font-medium">Inspections</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.topAreas.map((row) => (
                        <tr key={row.area} className="border-t border-ops-foreground/10">
                          <td className="py-2">{row.area}</td>
                          <td className="py-2 tabular-nums">{row.listings}</td>
                          <td className="py-2 tabular-nums">{row.inspections}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <AdminEmpty title="No areas yet" body="Published listings will rank areas here." />
              )}
            </AdminCard>
          </div>
        </>
      ) : null}
    </div>
  );
}
