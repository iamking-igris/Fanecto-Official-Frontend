// UI only: never grants access or reads protected content. Explicit patterns
// keep newly added routes from silently inheriting an unrelated avatar list.
export type LoadingRole = "student" | "seeker" | "landlord" | "agent" | "inspector" | "admin";
export type PageLayout =
  | "home" | "about" | "article" | "faq" | "help" | "pricing" | "how" | "contact" | "auth" | "register"
  | "dashboard" | "profile" | "person" | "homes" | "property" | "inventory" | "wizard"
  | "inbox" | "leads" | "agreements" | "agreement" | "inspections" | "inspection"
  | "payments" | "settings" | "settings-form" | "verification" | "availability" | "directory"
  | "roommates" | "roommate" | "reports" | "admin-overview" | "admin-analytics" | "admin-list"
  | "admin-detail" | "admin-verification" | "admin-health" | "admin-backups" | "admin-settings"
  | "support" | "unknown";

const groups: Record<Exclude<PageLayout, "unknown">, string[]> = {
  home: ["/"],
  about: ["/about"],
  article: ["/privacy", "/terms", "/settings/legal"],
  faq: ["/faq"],
  help: ["/help"],
  pricing: ["/pricing"],
  how: ["/how-it-works"],
  contact: ["/contact"],
  auth: ["/login", "/forgot-password", "/auth/callback"],
  register: ["/register"],
  dashboard: ["/dashboard", "/agent", "/landlord", "/inspector/dashboard"],
  profile: ["/profile", "/agent/profile", "/landlord/profile", "/inspector/profile"],
  person: ["/people/:id"],
  homes: ["/properties", "/saved"],
  property: ["/properties/:id"],
  inventory: ["/agent/properties", "/landlord/properties"],
  wizard: ["/agent/properties/new", "/landlord/properties/new", "/landlord/properties/:id", "/roommates/new"],
  inbox: ["/messages", "/inbox", "/agent/messages", "/agent/inbox", "/landlord/messages", "/landlord/inbox", "/inspector/messages", "/inspector/inbox", "/admin/messages"],
  leads: ["/agent/leads"],
  agreements: ["/agent/agreements", "/landlord/agreements", "/admin/agreements"],
  agreement: ["/agent/agreements/:id", "/landlord/agreements/:id", "/admin/agreements/:id"],
  inspections: ["/inspections", "/agent/inspections", "/landlord/inspections", "/inspector/inspections"],
  inspection: ["/inspector/inspections/:id"],
  payments: ["/payments", "/agent/payments", "/landlord/payments", "/inspector/earnings", "/inspector/payouts"],
  settings: ["/settings"],
  "settings-form": ["/settings/account", "/settings/security", "/settings/notifications"],
  verification: ["/settings/verification", "/landlord/verification", "/agent/verification"],
  availability: ["/agent/availability", "/inspector/availability"],
  directory: ["/landlord/agents"],
  roommates: ["/roommates"],
  roommate: ["/roommates/:id"],
  reports: ["/inspector/reports", "/disputes"],
  "admin-overview": ["/admin", "/admin/action-centre"],
  "admin-analytics": ["/admin/analytics", "/admin/revenue"],
  "admin-list": ["/admin/inbox", "/admin/agents", "/admin/audit-logs", "/admin/communications", "/admin/contact", "/admin/disputes", "/admin/inspections", "/admin/payments", "/admin/payouts", "/admin/properties", "/admin/refunds", "/admin/reports", "/admin/reviews", "/admin/roles", "/admin/roommates", "/admin/support", "/admin/suspensions", "/admin/users", "/admin/verified"],
  "admin-detail": ["/admin/disputes/:id", "/admin/users/:id", "/disputes/:id"],
  "admin-verification": ["/admin/verification"],
  "admin-health": ["/admin/health", "/admin/api-centre"],
  "admin-backups": ["/admin/backups"],
  "admin-settings": ["/admin/settings", "/admin/announcements"],
  support: ["/support"],
};
const exact = new Map<string, PageLayout>();
const dynamic: { pattern: string[]; layout: PageLayout }[] = [];
for (const [layout, paths] of Object.entries(groups) as [PageLayout, string[]][]) {
  for (const path of paths) {
    if (path.includes(":")) dynamic.push({ pattern: path.split("/"), layout });
    else exact.set(path, layout);
  }
}
const publicPaths = new Set(["/", "/about", "/privacy", "/terms", "/faq", "/help", "/pricing", "/how-it-works", "/contact"]);
const roles = new Set(["landlord", "agent", "inspector", "admin"]);

export function resolvePageSkeleton(pathname: string, role?: LoadingRole) {
  const path = pathname.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
  const parts = path.split("/");
  const layout = exact.get(path) ?? dynamic.find(({ pattern }) =>
    pattern.length === parts.length && pattern.every((part, i) => part.startsWith(":") ? Boolean(parts[i]) : part === parts[i])
  )?.layout ?? "unknown";
  const scoped = roles.has(parts[1]) ? parts[1] as LoadingRole : undefined;
  const discovery = parts[1] === "properties" || parts[1] === "people" || path === "/roommates";
  const frame = layout === "auth" || layout === "register" ? "auth"
    : publicPaths.has(path) || (discovery && !role) ? "public" : "workspace";
  return { layout, frame, role: scoped ?? role ?? "student", path } as const;
}
