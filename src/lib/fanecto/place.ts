/**
 * Join place parts that have text. Empty and whitespace-only parts are
 * dropped, so a missing area or city never leaves a stray comma.
 * A dedicated label uses `formatPlace(...) || "Not set"`.
 */
export function formatPlace(...parts: Array<string | null | undefined>): string {
  return parts
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter((part) => part.length > 0)
    .join(", ");
}
