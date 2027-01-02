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
  /** Admin inbox lives on Communication Oversight. `/admin/messages` redirects there. */
  messages: "/admin/communications",
  support: "/admin/support",
  reports: "/admin/reports",
  disputes: "/admin/disputes",
  announcements: "/admin/announcements",
  roles: "/admin/roles",
  auditLogs: "/admin/audit-logs",
  health: "/admin/health",
  backups: "/admin/backups",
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
  reports_open: ADMIN_ROUTES.disputes,
  disputes_open: ADMIN_ROUTES.disputes,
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
  if (!id) return ADMIN_ROUTES.communications;
  return `${ADMIN_ROUTES.communications}?id=${encodeURIComponent(id)}`;
}

function conversationIdFromSearch(search: string): string {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  return (params.get("id") || params.get("c") || "").trim();
}

/** Old admin inbox URLs resolve to Communication Oversight. */
export function rewriteAdminInboxHref(href: string): string {
  const { path, search } = splitHref(href);
  if (path === "/admin/messages" || path === "/admin/inbox" || path.startsWith("/admin/messages/") || path.startsWith("/admin/inbox/")) {
    return adminMessagesHref(conversationIdFromSearch(search));
  }
  return href;
}

export function adminSupportHref(ticketId?: string | null): string {
  const id = typeof ticketId === "string" ? ticketId.trim() : "";
  if (!id) return ADMIN_ROUTES.support;
  return `${ADMIN_ROUTES.support}?ticket=${encodeURIComponent(id)}`;
}

function splitHref(href: string): { path: string; search: string } {
  const trimmed = href.trim();
  if (!trimmed) return { path: "", search: "" };
  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const url = new URL(trimmed);
      return {
        path: url.pathname.replace(/\/$/, "") || "/",
        search: url.search,
      };
    }
  } catch {
    return { path: "", search: "" };
  }
  const [rawPath, rawSearch] = trimmed.split("?");
  const path = (rawPath ?? "").split("#")[0]?.replace(/\/$/, "") || "/";
  return { path, search: rawSearch ? `?${rawSearch.split("#")[0]}` : "" };
}

function normalizePath(href: string): string {
  return splitHref(href).path;
}

function withSearch(path: string, search: string): string {
  return search ? `${path}${search}` : path;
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
  const { path, search } = splitHref(href);
  if (!path) return fallbackKey ? (ATTENTION_HREFS[fallbackKey] ?? null) : null;
  if (path === ADMIN_ROUTES.reports) return ADMIN_ROUTES.disputes;
  if (path === "/admin/messages" || path === "/admin/inbox" || path.startsWith("/admin/messages/") || path.startsWith("/admin/inbox/")) {
    return adminMessagesHref(conversationIdFromSearch(search));
  }
  if (KNOWN_HREFS.has(path)) return withSearch(path, search);
  if (path.startsWith(`${ADMIN_ROUTES.users}/`) && path !== ADMIN_ROUTES.users) {
    return path;
  }
  if (path.startsWith(`${ADMIN_ROUTES.disputes}/`)) return path;
  if (path.startsWith(`${ADMIN_ROUTES.agreements}/`)) return path;
  if (path.startsWith("/admin/messages") || path.startsWith("/admin/inbox")) {
    return adminMessagesHref(conversationIdFromSearch(search));
  }
  if (path.startsWith(`${ADMIN_ROUTES.support}`)) return withSearch(ADMIN_ROUTES.support, search);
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
