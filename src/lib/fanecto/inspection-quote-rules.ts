/**
 * Provisional quote validation constants — product has not locked these.
 * Change in one place only.
 */
export const MIN_INSPECTION_FEE = 1_000; // ₦ — provisional
export const MAX_LINE_ITEM = 1_000_000; // ₦ sanity cap — provisional
export const MIN_LEAD_HOURS = 2; // appointment must be this far ahead — provisional
export const SLOT_OVERLAP_HOURS = 2; // reject if overlaps another active job within this window

export const ACTIVE_SLOT_STATUSES = [
  "awaiting_property_authorization",
  "confirmed",
  "scheduled",
  "in_progress",
] as const;
