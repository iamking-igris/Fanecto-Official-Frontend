/**
 * Frontend-owned admin routes. Backend `href` values are remapped onto this
 * list so overview cards never send an admin to a missing page.
 */

export const ADMIN_ROUTES = {
  overview: "/admin",
  actionCentre: "/admin/action-centre",
  analytics: "/admin/analytics",
  users: "/admin/users",
  verification: "/admin/verification",
  verified: "/admin/verified",
  suspensions: "/admin/suspensions",
  properties: "/admin/properties",
  inspections: "/admin/inspections",
  agents: "/admin/agents",
  agreements: "/admin/agreements",
  roommates: "/admin/roommates",
  payments: "/admin/payments",
  payouts: "/admin/payouts",
  refunds: "/admin/refunds",
  revenue: "/admin/revenue",
  communications: "/admin/communications",
  messages: "/admin/messages",
  support: "/admin/support",
  reports: "/admin/reports",
  announcements: "/admin/announcements",
  roles: "/admin/roles",
  auditLogs: "/admin/audit-logs",
  health: "/admin/health",
  apiCentre: "/admin/api-centre",
  settings: "/admin/settings",
} as const;

export type AdminRoute = (typeof ADMIN_ROUTES)[keyof typeof ADMIN_ROUTES];

const KNOWN_HREFS = new Set<string>(Object.values(ADMIN_ROUTES));

const ATTENTION_HREFS: Record<string, string> = {
  identity_pending: ADMIN_ROUTES.verification,
  support_open: ADMIN_ROUTES.support,
  refunds_pending: ADMIN_ROUTES.refunds,
  payouts_awaiting: ADMIN_ROUTES.payouts,
  reports_open: ADMIN_ROUTES.reports,
  appeals_open: ADMIN_ROUTES.suspensions,
};

/** Profile page for a person chip. Empty ids stay unlinked. */
export function adminUserHref(userId: string | null | undefined): string | null {
  const id = typeof userId === "string" ? userId.trim() : "";
  if (!id) return null;
  return `${ADMIN_ROUTES.users}/${encodeURIComponent(id)}`;
}

export function adminMessagesHref(conversationId?: string | null): string {
  const id = typeof conversationId === "string" ? conversationId.trim() : "";
  if (!id) return ADMIN_ROUTES.messages;
  return `${ADMIN_ROUTES.messages}?c=${encodeURIComponent(id)}`;
}

export function adminSupportHref(ticketId?: string | null): string {
  const id = typeof ticketId === "string" ? ticketId.trim() : "";
  if (!id) return ADMIN_ROUTES.support;
  return `${ADMIN_ROUTES.support}?ticket=${encodeURIComponent(id)}`;
}

function normalizePath(href: string): string {
  const trimmed = href.trim();
  if (!trimmed) return "";
  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return new URL(trimmed).pathname.replace(/\/$/, "") || "/";
    }
  } catch {
    return "";
  }
  const path = trimmed.split("?")[0]?.split("#")[0] ?? "";
  return path.replace(/\/$/, "") || "/";
}

/** Keep only frontend routes that exist. Unknown hrefs become null. */
export function resolveAdminHref(href: unknown, fallbackKey?: string): string | null {
  if (fallbackKey && ATTENTION_HREFS[fallbackKey]) {
    const mapped = ATTENTION_HREFS[fallbackKey];
    if (typeof href !== "string" || !href.trim()) return mapped;
  }
  if (typeof href !== "string") {
    return fallbackKey ? (ATTENTION_HREFS[fallbackKey] ?? null) : null;
  }
  const path = normalizePath(href);
  if (!path) return fallbackKey ? (ATTENTION_HREFS[fallbackKey] ?? null) : null;
  if (KNOWN_HREFS.has(path)) return path;
  if (path.startsWith(`${ADMIN_ROUTES.users}/`) && path !== ADMIN_ROUTES.users) {
    return path;
  }
  if (path.startsWith(`${ADMIN_ROUTES.agreements}/`)) return path;
  if (path.startsWith(`${ADMIN_ROUTES.messages}`)) return ADMIN_ROUTES.messages;
  if (path.startsWith(`${ADMIN_ROUTES.support}`)) return ADMIN_ROUTES.support;
  return fallbackKey ? (ATTENTION_HREFS[fallbackKey] ?? ADMIN_ROUTES.overview) : null;
}

export function attentionHref(key: string, href: unknown): string {
  return resolveAdminHref(href, key) ?? ADMIN_ROUTES.overview;
}

export function activityHref(kind: string, href: unknown): string | null {
  const resolved = resolveAdminHref(href);
  if (resolved) return resolved;
  if (kind === "signup") return ADMIN_ROUTES.users;
  if (kind === "listing") return ADMIN_ROUTES.properties;
  if (kind === "inspection") return ADMIN_ROUTES.inspections;
  if (kind === "payment") return ADMIN_ROUTES.payments;
  if (kind === "audit") return ADMIN_ROUTES.auditLogs;
  if (kind === "support") return ADMIN_ROUTES.support;
  return null;
}
