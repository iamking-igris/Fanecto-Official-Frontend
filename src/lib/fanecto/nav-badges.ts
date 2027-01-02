import type { BadgeSummary } from "../../api/services/realtime.ts";
import type { Role } from "./types.ts";

export type NavBadgeKind = "messages" | "agreements" | "inspections" | "disputes" | "identity" | "support" | null;

export function navBadgeKind(to: string): NavBadgeKind {
  if (to === "/admin/disputes") return "disputes";
  if (to === "/admin/verification") return "identity";
  if (to === "/admin/support") return "support";
  if (to.includes("messages") || to === "/admin/communications") return "messages";
  if (to === "/agent/leads" || to.includes("agreements")) return "agreements";
  if (to.includes("/inspections") || to.endsWith("inspections")) return "inspections";
  return null;
}

export function navBadgeCount(to: string, role: Role, badges: BadgeSummary): number {
  const kind = navBadgeKind(to);
  if (kind === "disputes") return role === "admin" ? badges.disputes_open ?? 0 : 0;
  if (kind === "identity") return role === "admin" ? badges.identity_pending ?? 0 : 0;
  if (kind === "support") return role === "admin" ? badges.support_open ?? 0 : 0;
  if (kind === "messages") return badges.unread_messages;
  if (kind === "agreements") {
    if (role === "landlord" || role === "agent") return badges.pending_agreements;
    return 0;
  }
  if (kind === "inspections") {
    if (
      role === "inspector" ||
      role === "agent" ||
      role === "landlord" ||
      role === "student" ||
      role === "seeker"
    ) {
      return badges.pending_inspections;
    }
    return 0;
  }
  return 0;
}

export function navBadgeLabel(to: string, count: number): string {
  const kind = navBadgeKind(to);
  if (kind === "messages") return count === 1 ? "1 unread message" : `${count} unread messages`;
  if (kind === "agreements") return count === 1 ? "1 pending agreement" : `${count} pending agreements`;
  if (kind === "inspections") return count === 1 ? "1 pending inspection" : `${count} pending inspections`;
  if (kind === "identity") return count === 1 ? "1 pending identity check" : `${count} pending identity checks`;
  if (kind === "support") return count === 1 ? "1 open support ticket" : `${count} open support tickets`;
  if (kind === "disputes") return count === 1 ? "1 open dispute or report" : `${count} open disputes and reports`;
  return "";
}

export function moreMenuBadgeCount(
  items: { to: string }[],
  role: Role,
  badges: BadgeSummary,
): number {
  return items.reduce((sum, item) => sum + navBadgeCount(item.to, role, badges), 0);
}
