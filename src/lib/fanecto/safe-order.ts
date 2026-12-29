/** Sort server dates without inventing dates or throwing on partial/legacy rows. */
export function timestampValue(value: unknown): number | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const stamp = Date.parse(value);
  return Number.isFinite(stamp) ? stamp : null;
}

/** Unknown timestamps sort last in either direction; stable ties keep input order. */
export function compareTimestamps(a: unknown, b: unknown, order: "asc" | "desc" = "asc"): number {
  const left = timestampValue(a), right = timestampValue(b);
  if (left === null) return right === null ? 0 : 1;
  if (right === null) return -1;
  return order === "asc" ? left - right : right - left;
}

/** Alphabetical names and HH:mm slots also tolerate omitted/invalid values. */
export function compareText(a: unknown, b: unknown): number {
  const left = typeof a === "string" && a.trim() ? a : null;
  const right = typeof b === "string" && b.trim() ? b : null;
  if (left === null) return right === null ? 0 : 1;
  if (right === null) return -1;
  return left.localeCompare(right);
}
