import type { ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AdminCard, AdminEmpty } from "./chrome";

const COLORS = [
  "#a1112b",
  "var(--ops-chart-secondary)",
  "#d4a017",
  "#2f6b4f",
  "#6b8cae",
  "#c45c26",
];

const tooltipStyle = {
  background: "var(--ops-tooltip-bg)",
  border: "1px solid var(--ops-tooltip-border)",
  borderRadius: 12,
  color: "var(--ops-tooltip-fg)",
};

const legendStyle = { color: "var(--color-ops-foreground)" };

function ChartFrame({
  title,
  children,
  empty,
}: {
  title: string;
  children: ReactNode;
  empty?: boolean;
}) {
  return (
    <AdminCard>
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      {empty ? (
        <p className="py-10 text-sm text-ops-muted">No data in this range.</p>
      ) : (
        <div className="h-64 w-full min-w-0">{children}</div>
      )}
    </AdminCard>
  );
}

export function AdminAreaChart({
  title,
  data,
  series,
}: {
  title: string;
  data: Array<Record<string, string | number>>;
  series: Array<{ key: string; label: string; color?: string }>;
}) {
  return (
    <ChartFrame title={title} empty={!data.length}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <CartesianGrid stroke="var(--ops-chart-grid)" />
          <XAxis dataKey="date" stroke="var(--ops-chart-axis)" fontSize={11} />
          <YAxis stroke="var(--ops-chart-axis)" fontSize={11} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={legendStyle} />
          {series.map((item, index) => (
            <Area
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color ?? COLORS[index % COLORS.length]}
              fill={item.color ?? COLORS[index % COLORS.length]}
              fillOpacity={0.18}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function AdminLineChart({
  title,
  data,
  series,
}: {
  title: string;
  data: Array<Record<string, string | number>>;
  series: Array<{ key: string; label: string; color?: string }>;
}) {
  return (
    <ChartFrame title={title} empty={!data.length}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="var(--ops-chart-grid)" />
          <XAxis dataKey="date" stroke="var(--ops-chart-axis)" fontSize={11} />
          <YAxis stroke="var(--ops-chart-axis)" fontSize={11} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={legendStyle} />
          {series.map((item, index) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color ?? COLORS[index % COLORS.length]}
              strokeWidth={2}
              dot={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function AdminBarChart({
  title,
  data,
  xKey,
  bars,
}: {
  title: string;
  data: Array<Record<string, string | number>>;
  xKey: string;
  bars: Array<{ key: string; label: string; color?: string }>;
}) {
  return (
    <ChartFrame title={title} empty={!data.length}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid stroke="var(--ops-chart-grid)" />
          <XAxis dataKey={xKey} stroke="var(--ops-chart-axis)" fontSize={11} />
          <YAxis stroke="var(--ops-chart-axis)" fontSize={11} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={legendStyle} />
          {bars.map((item, index) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              fill={item.color ?? COLORS[index % COLORS.length]}
              radius={[6, 6, 0, 0]}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function AdminDonutChart({
  title,
  data,
}: {
  title: string;
  data: Array<{ name: string; value: number }>;
}) {
  const rows = data.filter((item) => item.value > 0);
  if (!rows.length) {
    return (
      <AdminCard>
        <h2 className="mb-2 text-base font-semibold">{title}</h2>
        <AdminEmpty title="No records" body="Nothing to chart for this breakdown yet." />
      </AdminCard>
    );
  }
  return (
    <ChartFrame title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" innerRadius={52} outerRadius={80}>
            {rows.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={legendStyle} />
        </PieChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function FunnelBars({
  steps,
}: {
  steps: Array<{ label: string; value: number }>;
}) {
  const max = Math.max(...steps.map((step) => step.value), 1);
  return (
    <AdminCard>
      <h2 className="mb-4 text-base font-semibold">Conversion funnel</h2>
      <div className="space-y-3">
        {steps.map((step) => (
          <div key={step.label}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{step.label}</span>
              <span className="tabular-nums">{step.value.toLocaleString("en-NG")}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-ops-foreground/10">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300"
                style={{ width: `${(100 * step.value) / max}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}
