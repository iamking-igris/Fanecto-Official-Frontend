import type { BadgeSummary } from "../../api/services/realtime.ts";
import type { Role } from "./types.ts";

export type NavBadgeKind = "messages" | "agreements" | "inspections" | "disputes" | null;

export function navBadgeKind(to: string): NavBadgeKind {
  if (to.includes("disputes") || to.includes("/reports")) return "disputes";
  if (to.includes("messages")) return "messages";
  if (to.includes("agreements")) return "agreements";
  if (to.includes("/inspections") || to.endsWith("inspections")) return "inspections";
  return null;
}

export function navBadgeCount(to: string, role: Role, badges: BadgeSummary): number {
  const kind = navBadgeKind(to);
  if (kind === "disputes") return role === "admin" ? badges.disputes_open ?? 0 : 0;
  if (kind === "messages") return badges.unread_messages;
  if (kind === "agreements") {
    if (role === "landlord" || role === "agent" || role === "admin") return badges.pending_agreements;
    return 0;
  }
  if (kind === "inspections") {
    if (
      role === "inspector" ||
      role === "agent" ||
      role === "landlord" ||
      role === "student" ||
      role === "seeker" ||
      role === "admin"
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
