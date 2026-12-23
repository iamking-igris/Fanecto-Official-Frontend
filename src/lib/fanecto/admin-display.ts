/**
 * Human-readable admin queue presentation.
 *
 * Cards render from this view model so labels stay consistent and raw UUIDs
 * never become the primary text. Mapping stays defensive when Backend PR #36
 * fields are absent.
 */

import type {
  AdminDisplay,
  AdminInspectionCard,
  AdminPaymentCard,
  AdminPropertyCard,
  AdminRecord,
  AdminRoommateListingCard,
  AdminTargetCard,
  AdminUserCard,
} from "../../api/services/admin.ts";
import { ROLE_LABEL } from "./constants.ts";
import type { Role } from "./types.ts";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const USER_KINDS = new Set([
  "people",
  "users",
  "identity",
  "badges",
  "agents",
  "admins",
  "suspended",
]);

const ACTION_LABELS: Record<string, string> = {
  "user.status.suspended": "Suspended user",
  "user.status.restricted": "Restricted user",
  "user.status.active": "Restored user access",
  "user.suspend": "Suspended user",
  "user.verification": "Updated verification",
  "verification.set": "Updated verification",
  "announcement.publish": "Published announcement",
  "reviews.hide": "Hid review",
  "reviews.restore": "Restored review",
  "identity.approve": "Approved identity",
  "identity.reject": "Rejected identity",
  "identity.document.view": "Viewed identity document",
  "users.suspend": "Suspended user",
  "users.restrict": "Restricted user",
  "users.restore access": "Restored user access",
  "agents.suspend": "Suspended agent",
  "agents.restrict": "Restricted agent",
  "agents.restore access": "Restored agent access",
  "suspended.restore access": "Restored user access",
  "badges.award": "Awarded Fanecto Verified",
  "badges.revoke": "Revoked Fanecto Verified",
  "people.award": "Awarded Fanecto Verified",
  "people.revoke": "Revoked Fanecto Verified",
  "listings.unpublish": "Unpublished listing",
  "rooms.pause": "Paused roommate listing",
  "support.review": "Marked support ticket reviewing",
  "support.resolve": "Resolved support ticket",
  "support.reopen": "Reopened support ticket",
  "diagnostic.database": "Ran database check",
  "diagnostic.identity": "Ran identity check",
  "diagnostic.email": "Sent test email",
  "diagnostic.storage": "Ran storage check",
  "diagnostic.payments": "Ran payments check",
};

const STATUS_LABELS: Record<string, string> = {
  awaiting_approval: "Awaiting approval",
  awaiting_acceptance: "Awaiting acceptance",
  awaiting_confirmation: "Awaiting inspector",
  awaiting_property_authorization: "Awaiting property authorization",
  awaiting_student: "Awaiting student",
  settlement_pending: "Settlement pending",
  not_required: "Not required",
  not_submitted: "Not submitted",
  not_applicable: "Not applicable",
  pending_review: "Pending review",
  in_progress: "In progress",
  payment_pending: "Payment required",
  report_ready: "Report ready",
  access_declined: "Access declined",
  no_show: "No-show",
  needs_attention: "Needs attention",
  "needs-attention": "Needs attention",
  restore_access: "Restore access",
};

const KIND_LABELS: Record<string, string> = {
  rental: "Rent",
  inspection: "Inspection",
  roommate: "Roommate fee",
};

const PROVIDER_LABELS: Record<string, string> = {
  mock: "Test provider",
  paystack: "Paystack",
  unspecified: "Unspecified",
};

const FIELD_LABELS: Record<string, string> = {
  display_name: "Name",
  account_status: "Account status",
  verification_status: "Verification",
  fanecto_verified: "Fanecto Verified",
  document_on_file: "Document on file",
  property_authorization_status: "Property authorization",
  report_status: "Report",
  payout_status: "Payout",
  total_payable: "Total payable",
  fanecto_fee: "Fanecto fee",
  target_role: "Reviewed role",
  bank_name: "Bank",
  account_name: "Account name",
};

export type AdminBadge = { label: string; status: string };

export type AdminPersonSlot = {
  label: string;
  person: AdminUserCard;
};

export type AdminCardModel = {
  kind: string;
  id: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  badges: AdminBadge[];
  people: AdminPersonSlot[];
  property: AdminPropertyCard | null;
  listing: AdminRoommateListingCard | null;
  inspection: AdminInspectionCard | null;
  payment: AdminPaymentCard | null;
  rating: number | null;
  comment: string | null;
  hidden: boolean;
  reviewByline: string | null;
  amountLabel: string | null;
  feeLabel: string | null;
  kindLabel: string | null;
  providerLabel: string | null;
  scheduledLabel: string | null;
  reason: string | null;
  description: string | null;
  restricted: boolean;
  details: Array<{ label: string; value: string }>;
  fanectoVerified: boolean;
  role: string | null;
  actionName: string;
  primaryTexts: string[];
};

export function looksLikeId(value: unknown): boolean {
  return typeof value === "string" && UUID_RE.test(value.trim());
}

export function humanText(value: unknown, fallback = ""): string {
  if (value == null) return fallback;
  const text = String(value).trim();
  if (!text || looksLikeId(text)) return fallback;
  return text;
}

export function humanizeLabel(key: string): string {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  const cleaned = key.replaceAll("_", " ").replaceAll(".", " ").trim();
  if (!cleaned) return "Detail";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function humanizeStatus(value: unknown): string {
  const raw = humanText(value);
  if (!raw) return "";
  if (STATUS_LABELS[raw]) return STATUS_LABELS[raw];
  const spaced = raw.replaceAll("_", " ").replaceAll("-", " ").trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function humanizeAction(value: unknown): string {
  const raw = humanText(value);
  if (!raw) return "Updated record";
  if (ACTION_LABELS[raw]) return ACTION_LABELS[raw];
  if (raw.includes(".")) {
    const [head, ...rest] = raw.split(".");
    const tail = rest.join(" ").replaceAll("_", " ");
    if (head === "user" && rest[0] === "status" && rest[1]) {
      return `${humanizeStatus(rest[1])} user`;
    }
    return humanizeLabel(`${head} ${tail}`.trim());
  }
  return humanizeStatus(raw);
}

export function humanizeRole(value: unknown): string {
  const raw = humanText(value);
  if (!raw) return "";
  if (raw in ROLE_LABEL) return ROLE_LABEL[raw as Role];
  return humanizeStatus(raw);
}

export function humanizeKind(value: unknown): string {
  const raw = humanText(value);
  if (!raw) return "";
  return KIND_LABELS[raw] ?? humanizeStatus(raw);
}

export function humanizeProvider(value: unknown): string {
  const raw = humanText(value);
  if (!raw) return "";
  return PROVIDER_LABELS[raw] ?? humanizeStatus(raw);
}

export function formatAdminNaira(amount: unknown): string {
  const n = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(n)) return "₦0";
  return "₦" + Math.round(n).toLocaleString("en-NG");
}

export function formatAdminDateTime(iso: unknown): string {
  const raw = typeof iso === "string" ? iso : "";
  if (!raw) return "Unknown date";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  const day = date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${day}, ${time}`;
}

export function starRating(value: unknown): {
  value: number;
  filled: number;
  empty: number;
  label: string;
} {
  const n = typeof value === "number" ? value : Number(value);
  const rating = Number.isFinite(n) ? Math.min(5, Math.max(0, n)) : 0;
  const filled = Math.round(rating);
  return {
    value: rating,
    filled,
    empty: 5 - filled,
    label: rating ? `${rating} out of 5 stars` : "No rating",
  };
}

export function personInitials(name: string): string {
  const parts = name.split(" ").filter(Boolean).slice(0, 2);
  const letters = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return letters || "?";
}

function field(record: AdminRecord, key: string): string | number | boolean | null {
  return record.fields[key] ?? null;
}

function fieldText(record: AdminRecord, key: string): string {
  return humanText(field(record, key));
}

function fieldNumber(record: AdminRecord, key: string): number | null {
  const value = field(record, key);
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) {
    return Number(value);
  }
  return null;
}

function fieldBool(record: AdminRecord, key: string): boolean {
  const value = field(record, key);
  return value === true || value === 1 || value === "true";
}

function isTargetCard(
  value: AdminDisplay["target"],
): value is AdminTargetCard {
  return Boolean(value && typeof value === "object" && "label" in value);
}

function asUser(value: AdminDisplay["target"] | AdminUserCard | null | undefined) {
  if (!value) return null;
  if (isTargetCard(value)) return value.user ?? null;
  return value;
}

function fallbackPerson(
  record: AdminRecord,
  nameKeys: string[],
  role?: string | null,
): AdminUserCard | null {
  const name =
    nameKeys.map((key) => fieldText(record, key)).find(Boolean) ||
    fieldText(record, "email");
  if (!name) return null;
  return {
    id: "",
    name,
    email: fieldText(record, "email") || null,
    role: role ?? (fieldText(record, "role") || null),
    avatar_url: null,
  };
}

function pushPerson(
  people: AdminPersonSlot[],
  label: string,
  person: AdminUserCard | null | undefined,
) {
  if (!person?.name || looksLikeId(person.name)) return;
  people.push({ label, person });
}

function statusBadge(value: unknown): AdminBadge | null {
  const status = humanText(value);
  if (!status) return null;
  return { status, label: humanizeStatus(status) };
}

function collectPrimary(model: Omit<AdminCardModel, "primaryTexts">): string[] {
  const texts = [
    model.title,
    model.subtitle,
    model.comment,
    model.reviewByline,
    model.amountLabel,
    model.reason,
    model.description,
    model.property?.title,
    model.listing?.title,
    ...model.people.map((slot) => slot.person.name),
    ...model.details.map((item) => item.value),
    ...model.badges.map((badge) => badge.label),
  ];
  return texts.filter((text): text is string => Boolean(text && String(text).trim()));
}

function meaningfulDetails(record: AdminRecord): Array<{ label: string; value: string }> {
  const skip = new Set([
    "id",
    "display_name",
    "title",
    "subject",
    "comment",
    "email",
    "role",
    "action",
    "reason",
    "description",
    "rating",
    "hidden",
    "amount",
    "fanecto_fee",
    "total_payable",
    "kind",
    "provider",
    "status",
    "account_status",
    "verification_status",
    "fanecto_verified",
    "property_authorization_status",
    "report_status",
    "payout_status",
    "restricted",
  ]);
  const details: Array<{ label: string; value: string }> = [];
  for (const [key, value] of Object.entries(record.fields)) {
    if (skip.has(key) || key === "id" || key.endsWith("_id") || key.endsWith("_status")) continue;
    if (value == null || value === "") continue;
    if (typeof value === "string" && looksLikeId(value)) continue;
    const rendered =
      typeof value === "boolean"
        ? value
          ? "Yes"
          : "No"
        : typeof value === "number" &&
            ["amount", "total_payable", "fanecto_fee"].includes(key)
          ? formatAdminNaira(value)
          : humanText(value);
    if (!rendered) continue;
    details.push({
      label: humanizeLabel(key),
      value:
        key.endsWith("_status") || key === "category" || key === "context"
          ? humanizeStatus(rendered)
          : rendered,
    });
  }
  return details;
}

function userFromRecord(record: AdminRecord): AdminUserCard | null {
  return (
    record.display.user ??
    fallbackPerson(record, ["display_name", "name", "title"])
  );
}

export function presentAdminCard(kind: string, record: AdminRecord): AdminCardModel {
  const display = record.display ?? {};
  const people: AdminPersonSlot[] = [];
  const badges: AdminBadge[] = [];
  const property = display.property ?? null;
  const listing = display.roommate_listing ?? null;
  const inspection = display.inspection ?? null;
  const payment = display.payment ?? null;

  let title = humanText(record.title);
  let subtitle = humanText(record.subtitle);
  let rating: number | null = display.rating ?? fieldNumber(record, "rating");
  let comment = humanText(display.comment) || fieldText(record, "comment") || null;
  const hidden = display.hidden ?? fieldBool(record, "hidden");
  let reviewByline: string | null = null;
  let amountLabel: string | null = null;
  let feeLabel: string | null = null;
  let kindLabel: string | null = null;
  let providerLabel: string | null = null;
  let scheduledLabel: string | null = inspection?.scheduled_at
    ? formatAdminDateTime(inspection.scheduled_at)
    : null;
  let reason = fieldText(record, "reason") || null;
  let description = fieldText(record, "description") || null;
  const restricted = fieldBool(record, "restricted");
  const fanectoVerified = fieldBool(record, "fanecto_verified");
  const role = fieldText(record, "role") || display.user?.role || null;

  if (USER_KINDS.has(kind)) {
    const person = userFromRecord(record);
    pushPerson(people, "", person);
    title = title || person?.name || "User";
    subtitle =
      subtitle ||
      [person?.email, humanizeRole(person?.role || role)].filter(Boolean).join(" · ");
    const account = statusBadge(field(record, "account_status"));
    const verification = statusBadge(field(record, "verification_status"));
    if (account) badges.push(account);
    if (verification) badges.push(verification);
    if (fanectoVerified) badges.push({ status: "verified", label: "Fanecto Verified" });
  } else if (kind === "reviews") {
    const author = display.author ?? display.reviewer ?? null;
    const target = asUser(display.target);
    pushPerson(people, "Author", author);
    pushPerson(people, "About", target);
    const targetRole = humanizeRole(display.target_role || target?.role);
    const authorName = author?.name || "Someone";
    const targetName = target?.name || "a member";
    reviewByline = `by ${authorName} about ${targetName}${targetRole ? ` (${targetRole})` : ""}`;
    title = title || reviewByline;
    subtitle = subtitle || property?.title || comment || "";
    if (hidden) badges.push({ status: "hidden", label: "Hidden" });
    const stars = starRating(rating);
    if (stars.value) badges.push({ status: "rating", label: stars.label });
  } else if (kind === "payments" || kind === "refunds" || kind === "rent" || kind === "quotes") {
    const amount =
      payment?.amount ??
      fieldNumber(record, "amount") ??
      fieldNumber(record, "total_payable");
    if (amount != null) amountLabel = formatAdminNaira(amount);
    const fee = fieldNumber(record, "fanecto_fee");
    if (fee != null) feeLabel = formatAdminNaira(fee);
    kindLabel = humanizeKind(payment?.kind || field(record, "kind")) || null;
    providerLabel = humanizeProvider(field(record, "provider")) || null;
    pushPerson(people, kind === "refunds" ? "Recipient" : "Payer", display.payer);
    pushPerson(people, "From", display.from_user ?? display.landlord);
    pushPerson(people, "To", display.to_user);
    pushPerson(people, "Inspector", display.inspector);
    title =
      title ||
      [amountLabel, kindLabel || (kind === "quotes" ? "Quote" : humanizeLabel(kind)), property?.title]
        .filter(Boolean)
        .join(" · ") ||
      humanizeLabel(kind);
    subtitle = subtitle || property?.title || inspection?.property_title || "";
    const status = statusBadge(payment?.status || field(record, "status"));
    if (status) badges.push(status);
  } else if (kind === "inspections") {
    pushPerson(people, "Inspector", display.inspector);
    pushPerson(people, "Seeker", display.seeker);
    title = title || property?.title || inspection?.property_title || "Inspection";
    subtitle =
      subtitle ||
      [display.inspector?.name, display.seeker?.name].filter(Boolean).join(" · ");
    for (const key of [
      "status",
      "property_authorization_status",
      "report_status",
      "payout_status",
    ]) {
      const badge = statusBadge(field(record, key) || (key === "status" ? inspection?.status : null));
      if (badge) badges.push(badge);
    }
  } else if (kind === "agreements") {
    pushPerson(people, "Landlord", display.landlord);
    pushPerson(people, "Agent", display.agent);
    title =
      title ||
      [display.landlord?.name, display.agent?.name].filter(Boolean).join(" × ") ||
      "Agreement";
    subtitle = subtitle || property?.title || "";
    const status = statusBadge(field(record, "status"));
    if (status) badges.push(status);
  } else if (kind === "listings") {
    pushPerson(people, "Owner", display.owner);
    pushPerson(people, "Agent", display.agent);
    title = title || property?.title || fieldText(record, "title") || "Listing";
    subtitle = subtitle || display.owner?.name || property?.location || "";
    const status = statusBadge(property?.status || field(record, "status"));
    const verification = statusBadge(field(record, "verification_status"));
    if (status) badges.push(status);
    if (verification) badges.push(verification);
  } else if (kind === "audit" || kind === "announcements") {
    pushPerson(people, "Actor", display.actor);
    const target = display.target;
    if (isTargetCard(target)) {
      if (target.user) pushPerson(people, "Target", target.user);
      subtitle = subtitle || target.label;
    } else if (target) {
      pushPerson(people, "Target", target);
    }
    const action = humanizeAction(field(record, "action") || record.title);
    title =
      kind === "announcements"
        ? title || fieldText(record, "target") || "Announcement"
        : `${display.actor?.name || "System"} · ${action}`;
    if (kind === "audit") subtitle = subtitle || humanText(field(record, "target"), "Related record");
    reason = reason || fieldText(record, "reason") || null;
  } else if (kind === "communications") {
    for (const person of display.participants ?? []) {
      pushPerson(people, "", person);
    }
    title =
      title ||
      property?.title ||
      listing?.title ||
      humanizeStatus(field(record, "context")) ||
      "Conversation";
    subtitle =
      subtitle ||
      (display.participants ?? []).map((person) => person.name).filter(Boolean).join(" · ");
    if (restricted) badges.push({ status: "restricted", label: "Restricted" });
    const context = statusBadge(field(record, "context"));
    if (context) badges.push(context);
  } else if (kind === "rooms") {
    pushPerson(people, "Creator", display.creator);
    title = title || listing?.title || fieldText(record, "title") || "Roommate listing";
    subtitle = subtitle || [display.creator?.name, listing?.location].filter(Boolean).join(" · ");
    const status = statusBadge(listing?.status || field(record, "status"));
    if (status) badges.push(status);
  } else if (kind === "connections") {
    pushPerson(people, "Seeker", display.seeker);
    pushPerson(people, "Creator", display.creator);
    title = title || listing?.title || "Roommate connection";
    subtitle =
      subtitle ||
      [display.seeker?.name, display.creator?.name].filter(Boolean).join(" → ");
    const status = statusBadge(field(record, "status"));
    if (status) badges.push(status);
  } else if (kind === "payouts") {
    const person = display.user ?? null;
    pushPerson(people, "", person);
    title = title || person?.name || "Payout account";
    subtitle = subtitle || person?.email || "";
    const status = statusBadge(field(record, "status"));
    if (status) badges.push(status);
  } else if (kind === "support") {
    pushPerson(people, "", display.user);
    title = title || fieldText(record, "subject") || "Support ticket";
    subtitle = subtitle || display.user?.name || "";
    const status = statusBadge(field(record, "status"));
    const category = statusBadge(field(record, "category"));
    if (status) badges.push(status);
    if (category) badges.push(category);
  } else {
    title = title || fallbackTitle(record);
    subtitle = subtitle || "";
  }

  if (!title || looksLikeId(title)) title = fallbackTitle(record);
  if (looksLikeId(subtitle)) subtitle = "";

  const details = meaningfulDetails(record);
  const actionName =
    people[0]?.person.name || title || humanizeLabel(kind);

  const model: Omit<AdminCardModel, "primaryTexts"> = {
    kind,
    id: record.id,
    title,
    subtitle,
    dateLabel: formatAdminDateTime(record.date || display.created_at),
    badges,
    people,
    property,
    listing,
    inspection,
    payment,
    rating,
    comment,
    hidden: Boolean(hidden),
    reviewByline,
    amountLabel,
    feeLabel,
    kindLabel,
    providerLabel,
    scheduledLabel,
    reason,
    description,
    restricted,
    details,
    fanectoVerified,
    role,
    actionName,
  };
  return { ...model, primaryTexts: collectPrimary(model) };
}

function fallbackTitle(record: AdminRecord): string {
  return (
    fieldText(record, "display_name") ||
    fieldText(record, "title") ||
    fieldText(record, "subject") ||
    record.display.user?.name ||
    record.display.property?.title ||
    "Record"
  );
}

export function cardPrimaryTexts(kind: string, record: AdminRecord): string[] {
  return presentAdminCard(kind, record).primaryTexts;
}

export function primaryTextIsRawId(kind: string, record: AdminRecord): boolean {
  return cardPrimaryTexts(kind, record).some((text) => looksLikeId(text) || text === record.id);
}
