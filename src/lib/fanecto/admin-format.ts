/**
 * Admin money, percent, delta and CSV helpers.
 *
 * All money values from the admin API are integers in Naira.
 *
 * Revenue definitions (also documented on the Revenue page):
 * - total_sales: sum of captured payment amounts (GMV)
 * - platform_fees: sum of fanecto_fee on captured payments (gross revenue)
 * - refunds_total: refunded amounts
 * - refunded_fees: fees lost to refunds
 * - net_profit: platform_fees − refunded_fees
 * - payouts_paid / payouts_pending: money transferred / still owed
 * - take_rate_pct: platform_fees / total_sales × 100
 */

export function asFiniteNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return fallback;
}

export function formatAdminMoney(amount: unknown): string {
  const n = asFiniteNumber(amount, 0);
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

export function formatAdminCount(value: unknown): string {
  return Math.round(asFiniteNumber(value, 0)).toLocaleString("en-NG");
}

export function formatAdminPercent(value: unknown, digits = 1): string {
  const n = asFiniteNumber(value, 0);
  const rounded = Number(n.toFixed(digits));
  return `${rounded.toLocaleString("en-NG", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
}

export type DeltaTone = "up" | "down" | "flat";

export function deltaTone(delta: unknown, deltaPct?: unknown): DeltaTone {
  const d = asFiniteNumber(delta, 0);
  const p = asFiniteNumber(deltaPct, 0);
  if (d > 0 || (d === 0 && p > 0)) return "up";
  if (d < 0 || (d === 0 && p < 0)) return "down";
  return "flat";
}

export function formatAdminDelta(delta: unknown, deltaPct?: unknown): string {
  const d = asFiniteNumber(delta, 0);
  const p = asFiniteNumber(deltaPct, 0);
  const sign = d > 0 || p > 0 ? "+" : d < 0 || p < 0 ? "−" : "";
  const absDelta = Math.abs(d);
  const absPct = Math.abs(p);
  const count =
    absDelta >= 1000
      ? formatAdminCount(absDelta)
      : String(Math.round(absDelta * 100) / 100).replace(/\.0+$/, "");
  if (absPct === 0 && absDelta === 0) return "No change";
  if (absPct === 0) return `${sign}${count}`;
  return `${sign}${count} · ${sign}${formatAdminPercent(absPct, absPct % 1 === 0 ? 0 : 1)}`;
}

export function csvEscape(value: unknown): string {
  const text = value == null ? "" : String(value);
  if (/[",\n\r]/.test(text)) return `"${text.replaceAll('"', '""')}"`;
  return text;
}

export function toCsv(
  rows: Array<Record<string, unknown>>,
  columns: Array<{ key: string; header: string }>,
): string {
  const header = columns.map((col) => csvEscape(col.header)).join(",");
  const body = rows.map((row) =>
    columns.map((col) => csvEscape(row[col.key])).join(","),
  );
  return [header, ...body].join("\n");
}

export function downloadCsv(filename: string, csv: string): void {
  if (typeof document === "undefined") return;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export const ADMIN_RANGES = ["7d", "30d", "90d", "12m", "all"] as const;
export type AdminRange = (typeof ADMIN_RANGES)[number];

export function parseAdminRange(value: unknown): AdminRange {
  return ADMIN_RANGES.includes(value as AdminRange) ? (value as AdminRange) : "30d";
}

export function rangeLabel(range: AdminRange): string {
  switch (range) {
    case "7d":
      return "Last 7 days";
    case "30d":
      return "Last 30 days";
    case "90d":
      return "Last 90 days";
    case "12m":
      return "Last 12 months";
    case "all":
      return "All time";
  }
}
