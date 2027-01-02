import { verificationPath, requiresManualVerification } from "@/api/services/trust";
import { PushOffer } from "@/components/fanecto/device-push";
import { DashboardTour, ReplayTour } from "./dashboard-tour";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  DatabaseBackup,
  BadgeCheck,
  BarChart3,
  Megaphone,
  RotateCcw,
  ShieldAlert,
  Terminal,
  TrendingUp,
  Banknote,
  Bell,
  LogOut,
  ClipboardCheck,
  FileText,
  Handshake,
  Home,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Moon,
  Search,
  LifeBuoy,
  Mail,
  Settings,
  Shield,
  Sun,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { Fragment, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Logo } from "@/components/fanecto/logo";
import { NotificationCenter } from "@/components/fanecto/notification-center";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/fanecto/constants";
import { initials } from "@/lib/fanecto/format";
import { useCurrentFanectoUser, useFanecto } from "@/lib/fanecto/store";
import { isConversationUnread } from "@/lib/fanecto/unread";
import { EMPTY_BADGES } from "@/api/services/realtime";
import {
  moreMenuBadgeCount,
  navBadgeCount,
  navBadgeLabel,
} from "@/lib/fanecto/nav-badges";
import { NavCountBadge } from "@/components/layout/nav-badge";
import { AdminSearch } from "@/components/fanecto/admin-search";
import { MaintenanceBanner } from "@/components/fanecto/maintenance-banner";
import { useAdminTheme } from "@/lib/fanecto/use-admin-theme";
import type { Role } from "@/lib/fanecto/types";
import { cn } from "@/lib/utils";

type NavItem = { to: string; label: string; icon: typeof Home };

const ADMIN_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { to: "/admin", label: "Overview", icon: LayoutDashboard },
      {
        to: "/admin/action-centre",
        label: "Action Centre",
        icon: ClipboardCheck,
      },
      { to: "/admin/analytics", label: "Platform Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "People & Trust",
    items: [
      { to: "/admin/users", label: "User Management", icon: Users },
      {
        to: "/admin/verification",
        label: "Verifications",
        icon: Shield,
      },
      { to: "/admin/verified", label: "Fanecto Verified", icon: BadgeCheck },
      { to: "/admin/suspensions", label: "Trust & Safety", icon: ShieldAlert },
      { to: "/admin/disputes", label: "Disputes & Reports", icon: FileText },
    ],
  },
  {
    label: "Property Operations",
    items: [
      { to: "/admin/properties", label: "Properties & Listings", icon: Home },
      { to: "/admin/inspections", label: "Inspections", icon: ClipboardCheck },
      { to: "/admin/agents", label: "Agent Management", icon: Users },
      { to: "/admin/agreements", label: "Agreements", icon: Handshake },
      { to: "/admin/roommates", label: "Roommate Management", icon: Users },
    ],
  },
  {
    label: "Finance",
    items: [
      { to: "/admin/payments", label: "Transactions", icon: Wallet },
      { to: "/admin/payouts", label: "Payouts & Settlements", icon: Banknote },
      { to: "/admin/refunds", label: "Refunds", icon: RotateCcw },
      { to: "/admin/revenue", label: "Revenue", icon: TrendingUp },
    ],
  },
  {
    label: "Communication & Support",
    items: [
      {
        to: "/admin/communications",
        label: "Communication Oversight",
        icon: MessageSquare,
      },
      { to: "/admin/communications", label: "Messages", icon: MessageSquare },
      { to: "/admin/support", label: "Help & Support", icon: LifeBuoy },
      { to: "/admin/contact", label: "Contact Inbox", icon: Mail },
      { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
    ],
  },
  {
    label: "System Administration",
    items: [
      { to: "/admin/roles", label: "Administration", icon: Shield },
      { to: "/admin/audit-logs", label: "Audit Logs", icon: FileText },
      { to: "/admin/health", label: "System Health", icon: Activity },
      { to: "/admin/backups", label: "Backup & Recovery", icon: DatabaseBackup },
      { to: "/admin/api-centre", label: "API Centre", icon: Terminal },
      { to: "/admin/settings", label: "Platform Settings", icon: Settings },
    ],
  },
];
function adminGroup(to: string) {
  return ADMIN_GROUPS.find((g) => g.items.some((i) => i.to === to))?.label;
}

const NAV: Record<Role, NavItem[]> = {
  student: [
    { to: "/dashboard", label: "Home", icon: LayoutDashboard },
    { to: "/properties", label: "Find home", icon: Search },
    { to: "/saved", label: "Saved", icon: Home },
    { to: "/roommates", label: "Roommates", icon: Users },
    { to: "/inspections", label: "Inspections", icon: ClipboardCheck },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: "/payments", label: "Payments", icon: Wallet },
    { to: "/support", label: "Help & Support", icon: LifeBuoy },
    { to: "/settings", label: "Settings", icon: Settings },
    { to: "/profile", label: "Profile", icon: UserRound },
  ],
  seeker: [
    { to: "/dashboard", label: "Home", icon: LayoutDashboard },
    { to: "/properties", label: "Find home", icon: Search },
    { to: "/saved", label: "Saved", icon: Home },
    { to: "/inspections", label: "Inspections", icon: ClipboardCheck },
    { to: "/messages", label: "Messages", icon: MessageSquare },
    { to: "/payments", label: "Payments", icon: Wallet },
    { to: "/support", label: "Help & Support", icon: LifeBuoy },
    { to: "/settings", label: "Settings", icon: Settings },
    { to: "/profile", label: "Profile", icon: UserRound },
  ],
  landlord: [
    { to: "/landlord", label: "Overview", icon: LayoutDashboard },
    { to: "/landlord/properties", label: "Properties", icon: Home },
    { to: "/landlord/inspections", label: "Inspections", icon: ClipboardCheck },
    { to: "/landlord/agents", label: "Agents", icon: Users },
    { to: "/landlord/agreements", label: "Agreements", icon: Handshake },
    { to: "/landlord/payments", label: "Payments", icon: Wallet },
    { to: "/landlord/messages", label: "Messages", icon: MessageSquare },
    { to: "/landlord/verification", label: "Verification", icon: Shield },
    { to: "/settings", label: "Settings", icon: Settings },
    { to: "/landlord/profile", label: "Profile", icon: UserRound },
  ],
  agent: [
    { to: "/agent", label: "Overview", icon: LayoutDashboard },
    { to: "/agent/properties", label: "Listings", icon: Home },
    { to: "/agent/leads", label: "Leads", icon: Users },
    { to: "/agent/inspections", label: "Inspections", icon: ClipboardCheck },
    { to: "/agent/agreements", label: "Agreements", icon: Handshake },
    { to: "/agent/availability", label: "Availability", icon: ClipboardCheck },
    { to: "/agent/payments", label: "Payments", icon: Banknote },
    { to: "/agent/messages", label: "Messages", icon: MessageSquare },
    { to: "/agent/verification", label: "Verification", icon: Shield },
    { to: "/settings", label: "Settings", icon: Settings },
    { to: "/agent/profile", label: "Profile", icon: UserRound },
  ],
  inspector: [
    { to: "/inspector/dashboard", label: "Home", icon: LayoutDashboard },
    { to: "/inspector/inspections", label: "Jobs", icon: ClipboardCheck },
    { to: "/inspector/messages", label: "Messages", icon: MessageSquare },
    { to: "/inspector/earnings", label: "Pay", icon: Banknote },
    {
      to: "/inspector/availability",
      label: "Availability",
      icon: ClipboardCheck,
    },
    { to: "/inspector/payouts", label: "Payouts", icon: Banknote },
    { to: "/settings", label: "Settings", icon: Settings },
    { to: "/inspector/profile", label: "Profile", icon: UserRound },
  ],
  admin: ADMIN_GROUPS.flatMap((g) => g.items),
};

/** Primary bottom-nav destinations (max 4). Everything else opens in More. */
const MOBILE_PRIMARY: Record<Role, NavItem[]> = {
  student: [
    { to: "/dashboard", label: "Home", icon: LayoutDashboard },
    { to: "/properties", label: "Homes", icon: Search },
    { to: "/roommates", label: "Roommates", icon: Users },
    { to: "/messages", label: "Inbox", icon: MessageSquare },
  ],
  seeker: [
    { to: "/dashboard", label: "Home", icon: LayoutDashboard },
    { to: "/properties", label: "Homes", icon: Search },
    { to: "/messages", label: "Inbox", icon: MessageSquare },
    { to: "/payments", label: "Payments", icon: Wallet },
  ],
  landlord: [
    { to: "/landlord", label: "Home", icon: LayoutDashboard },
    { to: "/landlord/properties", label: "Listings", icon: Home },
    { to: "/landlord/messages", label: "Inbox", icon: MessageSquare },
    { to: "/landlord/payments", label: "Payments", icon: Wallet },
  ],
  agent: [
    { to: "/agent", label: "Home", icon: LayoutDashboard },
    { to: "/agent/properties", label: "Listings", icon: Home },
    { to: "/agent/leads", label: "Leads", icon: Users },
    { to: "/agent/messages", label: "Inbox", icon: MessageSquare },
  ],
  inspector: [
    { to: "/inspector/dashboard", label: "Home", icon: LayoutDashboard },
    { to: "/inspector/inspections", label: "Jobs", icon: ClipboardCheck },
    { to: "/inspector/messages", label: "Messages", icon: MessageSquare },
    { to: "/inspector/earnings", label: "Pay", icon: Banknote },
  ],
  admin: [
    { to: "/admin", label: "Ops", icon: LayoutDashboard },
    { to: "/admin/verification", label: "Verify", icon: Shield },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/payments", label: "Pay", icon: Wallet },
  ],
};

function isActivePath(pathname: string, to: string, home: string) {
  pathname = pathname.replace(/\/$/, "") || "/";
  if (to === home) return pathname === to;
  return pathname === to || pathname.startsWith(to + "/");
}

export function AppShell({
  children,
  role,
}: {
  children: React.ReactNode;
  role: Role;
}) {
  const user = useCurrentFanectoUser();
  const signOut = useFanecto((s) => s.signOut);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = NAV[role];
  const primary = MOBILE_PRIMARY[role];
  const dark = role === "admin";
  const adminTheme = useAdminTheme(dark);
  const invertLogo = adminTheme.dark;
  // The installed app's system bars should match the mobile navigation, not the brand accent.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const previous = meta?.content;
    root.dataset.appChrome = dark ? "admin" : "standard";
    const colour = dark ? (adminTheme.dark ? "#141210" : "#f8fafc") : "#fffdf9";
    if (meta) meta.content = colour;
    return () => {
      delete root.dataset.appChrome;
      if (meta && previous !== undefined) meta.content = previous;
    };
  }, [dark, adminTheme.dark, pathname]);
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const moreItems = useMemo(() => {
    const primaryTos = new Set(primary.map((p) => p.to));
    return items.filter((item) => !primaryTos.has(item.to));
  }, [items, primary]);

  const agreementSection = role === "agent" && isActivePath(pathname, "/agent/agreements", ROLE_HOME[role]);
  const moreActive = !agreementSection && moreItems.some((item) =>
    isActivePath(pathname, item.to, ROLE_HOME[role]),
  );

  const conversations = useFanecto((s) => s.conversations);
  const messages = useFanecto((s) => s.messages);
  const badges = useFanecto((s) => s.badges ?? EMPTY_BADGES);
  const badgesLoaded = useFanecto((s) => s.loaders.badges.loaded);
  const loadConversations = useFanecto((s) => s.loadConversations);
  const loadBadges = useFanecto((s) => s.loadBadges);
  useEffect(() => {
    if (!user) return;
    void loadConversations();
    void loadBadges();
  }, [user?.id, loadConversations, loadBadges]);
  const localUnreadMessages = useMemo(() => {
    if (!user) return 0;
    return conversations.filter(
      (conv) =>
        conv.participantIds.includes(user.id) &&
        isConversationUnread(conv, user.id, messages),
    ).length;
  }, [user, conversations, messages]);
  const liveBadges = useMemo(
    () => ({
      ...badges,
      unread_messages: badgesLoaded ? badges.unread_messages : localUnreadMessages,
    }),
    [badges, badgesLoaded, localUnreadMessages],
  );
  const moreBadgeCount = moreMenuBadgeCount(moreItems.filter(item => role !== "agent" || item.to !== "/agent/agreements"), role, liveBadges);

  return (
    <div className={cn("min-h-[calc(100dvh-env(safe-area-inset-top))] bg-background", dark && "bg-ops")}>
      <MaintenanceBanner />
      {user && pathname.replace(/\/$/, "") === ROLE_HOME[role] && (
        <DashboardTour key={user.id + role} user={user} items={items} />
      )}
      <div className="flex min-h-[calc(100dvh-env(safe-area-inset-top))]">
        <aside
          className={cn(
            "sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r lg:flex",
            dark
              ? "w-64 border-ops-foreground/10 bg-ops text-ops-foreground"
              : "border-border bg-card",
          )}
        >
          <div className="flex h-16 items-center px-4">
            <Logo invert={invertLogo} to={ROLE_HOME[role]} />
          </div>
          {dark && (
            <div className="px-6 pb-3 text-xs font-semibold uppercase tracking-widest text-ops-muted">
              Control Centre
            </div>
          )}
          <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-3">
            {items.map((item, index) => {
              const active = isActivePath(pathname, item.to, ROLE_HOME[role]);
              const Icon = item.icon;
              const group = adminGroup(item.to);
              const groupChanged =
                dark && group !== adminGroup(items[index - 1]?.to);
              const collapsed = Boolean(group && collapsedGroups[group]);
              return (
                <Fragment key={item.to}>
                  {groupChanged && group ? (
                    <button
                      type="button"
                      className="mt-4 mb-1 flex min-h-11 w-full items-center justify-between px-3 text-xs font-semibold uppercase tracking-wider text-ops-muted hover:text-ops-foreground"
                      aria-expanded={!collapsed}
                      onClick={() =>
                        setCollapsedGroups((prev) => ({
                          ...prev,
                          [group]: !prev[group],
                        }))
                      }
                    >
                      {group}
                      <span aria-hidden="true">{collapsed ? "+" : "–"}</span>
                    </button>
                  ) : null}
                  {collapsed ? null : (
                  <Link
                    aria-current={active ? "page" : undefined}
                    data-tour={item.to}
                    to={item.to}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? dark
                          ? "bg-primary/15 text-ops-accent ring-1 ring-inset ring-primary/20"
                          : "bg-secondary text-foreground"
                        : dark
                          ? "text-ops-muted hover:bg-ops-foreground/5 hover:text-ops-foreground"
                          : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground",
                    )}
                  >
                    <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
                      <Icon className="size-4" />
                      <NavCountBadge
                        count={navBadgeCount(item.to, role, liveBadges)}
                        label={navBadgeLabel(
                          item.to,
                          navBadgeCount(item.to, role, liveBadges),
                        )}
                      />
                    </span>
                    {item.label}
                  </Link>
                  )}
                </Fragment>
              );
            })}
          </nav>
          <div
            className={cn(
              "border-t px-4 py-3 text-xs",
              dark
                ? "border-ops-foreground/10 text-ops-muted"
                : "border-border text-muted-foreground",
            )}
          >
            {ROLE_LABEL[role]}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header
            className={cn(
              "sticky top-[env(safe-area-inset-top)] z-30 flex h-16 items-center justify-between gap-3 border-b px-4",
              dark
                ? "border-ops-foreground/10 bg-ops/90 text-ops-foreground backdrop-blur"
                : "border-border bg-background/90 backdrop-blur",
            )}
          >
            <div className="flex min-w-0 items-center gap-3 lg:hidden">
              <Logo invert={invertLogo} wordmark to={ROLE_HOME[role]} />
            </div>
            {dark ? <AdminSearch /> : null}
            <div className="ml-auto flex items-center gap-2">
              {dark ? <AdminSearch mobile /> : null}
              {dark ? (
                <button
                  type="button"
                  onClick={adminTheme.toggle}
                  aria-label={
                    adminTheme.theme === "dark"
                      ? "Switch admin panel to light mode"
                      : "Switch admin panel to dark mode"
                  }
                  title={adminTheme.theme === "dark" ? "Light mode" : "Dark mode"}
                  className="grid size-11 place-items-center rounded-full text-ops-foreground hover:bg-ops-foreground/10 focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {adminTheme.theme === "dark" ? (
                    <Sun className="size-4" />
                  ) : (
                    <Moon className="size-4" />
                  )}
                </button>
              ) : null}
              <NotificationCenter dark={dark} />
              {user ? (
                <Sheet open={accountOpen} onOpenChange={setAccountOpen}>
                  <SheetTrigger asChild>
                    <button
                      data-tour="account"
                      aria-label="Account menu"
                      className={cn(
                        "grid size-11 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-primary",
                        dark ? "hover:bg-ops-foreground/10" : "hover:bg-secondary",
                      )}
                    >
                      <Avatar className="size-9 text-foreground">
                        <AvatarImage src={user.avatar} alt="" />
                        <AvatarFallback>
                          {initials(user.displayName)}
                        </AvatarFallback>
                      </Avatar>
                    </button>
                  </SheetTrigger>
                  <SheetContent
                    side="bottom"
                    aria-describedby={undefined}
                    className="flex flex-col gap-1 overflow-y-auto p-3 pb-6 text-foreground sm:bottom-auto sm:left-auto sm:top-16 sm:right-4 sm:max-h-[calc(100dvh-5rem)] sm:w-80 sm:rounded-2xl sm:pb-3"
                  >
                    <SheetTitle className="truncate px-3 pt-2 pr-8">
                      {user.displayName}
                    </SheetTitle>
                    <p className="mb-2 truncate border-b px-3 pb-3 text-xs text-muted-foreground">
                      {ROLE_LABEL[role]} · {user.email}
                    </p>
                    {(
                      [
                        [
                          items.find((i) => i.label === "Profile")?.to ??
                            "/profile",
                          "View profile",
                          UserRound,
                        ],
                        ["/settings/account", "Manage account", Users],
                        ["/settings", "Settings", Settings],
                        ["/settings/notifications", "Notifications", Bell],
                        ["/settings/security", "Security", Shield],
                        [
                          role === "student" || role === "seeker"
                            ? "/support"
                            : "/help",
                          "Help & support",
                          LifeBuoy,
                        ],
                      ] as const
                    ).map(([to, label, Icon]) => (
                      <Link
                        key={to}
                        to={to as never}
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-secondary"
                      >
                        <Icon className="size-4" />
                        {label}
                      </Link>
                    ))}
                    <ReplayTour onStart={() => setAccountOpen(false)} />
                    <Button
                      variant="ghost"
                      className="justify-start gap-3 text-destructive"
                      onClick={() => {
                        signOut();
                        void navigate({ to: "/login" });
                      }}
                    >
                      <LogOut className="size-4" />
                      Log out
                    </Button>
                  </SheetContent>
                </Sheet>
              ) : null}
            </div>
          </header>
          <div
            className={cn(
              "page-enter flex-1",
              pathname.replace(/\/$/, "").endsWith("/messages")
                ? "px-3 py-2 lg:px-5"
                : "px-4 py-6 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:px-8 lg:pb-10",
              dark && "text-ops-foreground",
            )}
          >
            {user && user.accountStatus !== "active" ? (
              <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm">
                This account is {user.accountStatus}. Eligible actions are
                limited.
              </div>
            ) : null}
            {user && user.verificationStatus !== "verified" && requiresManualVerification(role) &&
              pathname.replace(/\/$/, "") === ROLE_HOME[role] && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
                  <div className="min-w-0"><p className="font-semibold text-sm">{user.verificationStatus === "pending" ? "Verification under review" : "Complete your verification"}</p>
                    <p className="text-xs text-muted-foreground">{role === "landlord" || role === "agent" ? "Required before publishing or starting new rental business." : "Identity and training approval are required for new inspections."}</p></div>
                  <Button asChild size="sm" variant="outline"><Link to={verificationPath(role)}>View verification</Link></Button>
                </div>
              )}
            {user && pathname.replace(/\/$/, "") === ROLE_HOME[role] && <PushOffer key={user.id} userId={user.id} />}
            {children}
          </div>
        </div>
      </div>

      {/* Mobile bottom nav: 4 primary + More */}
      <nav
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t lg:hidden",
          "pb-[calc(0.35rem+env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]",
          dark
            ? "border-ops-foreground/10 bg-ops text-ops-foreground"
            : "border-border bg-card",
        )}
      >
        {primary.map((item) => {
          const active = isActivePath(pathname, item.to, ROLE_HOME[role]) || (agreementSection && item.to === "/agent/leads");
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              data-tour={item.to}
              to={item.to}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150",
                active
                  ? "text-primary"
                  : dark
                    ? "text-ops-muted"
                    : "text-muted-foreground",
              )}
            >
              <span className="relative inline-flex size-6 items-center justify-center">
                <Icon
                  className={cn(
                    "size-4 transition-transform duration-150",
                    active && "scale-110",
                  )}
                />
                <NavCountBadge
                  count={navBadgeCount(item.to, role, liveBadges)}
                  label={navBadgeLabel(
                    item.to,
                    navBadgeCount(item.to, role, liveBadges),
                  )}
                />
              </span>
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          data-tour="more"
          onClick={() => setMoreOpen(true)}
          className={cn(
            "flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors duration-150",
            moreActive || moreOpen
              ? "text-primary"
              : dark
                ? "text-ops-muted"
                : "text-muted-foreground",
          )}
        >
          <span className="relative inline-flex size-6 items-center justify-center">
            <Menu
              className={cn(
                "size-4 transition-transform duration-150",
                (moreActive || moreOpen) && "scale-110",
              )}
            />
            <NavCountBadge
              count={moreBadgeCount}
              label={
                moreBadgeCount === 1
                  ? "1 pending item in More"
                  : `${moreBadgeCount} pending items in More`
              }
            />
          </span>
          More
        </button>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] overflow-y-auto [overflow-wrap:anywhere] rounded-t-3xl pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <SheetHeader className="text-left">
            <SheetTitle>More</SheetTitle>
            <p className="text-sm text-muted-foreground">
              {user
                ? `${user.displayName} · ${ROLE_LABEL[role]}`
                : ROLE_LABEL[role]}
            </p>
          </SheetHeader>
          <div className="mt-4 grid gap-1">
            {moreItems.map((item, index) => {
              const active = isActivePath(pathname, item.to, ROLE_HOME[role]);
              const Icon = item.icon;
              return (
                <Fragment key={item.to}>
                  {dark &&
                    adminGroup(item.to) !==
                      adminGroup(moreItems[index - 1]?.to) && (
                      <p className="mt-3 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {adminGroup(item.to)}
                      </p>
                    )}
                  <Link
                    aria-current={active ? "page" : undefined}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-secondary text-foreground"
                        : "text-foreground hover:bg-secondary/70",
                    )}
                  >
                    <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
                      <Icon className="size-4 text-primary" />
                      <NavCountBadge
                        count={navBadgeCount(item.to, role, liveBadges)}
                        label={navBadgeLabel(
                          item.to,
                          navBadgeCount(item.to, role, liveBadges),
                        )}
                      />
                    </span>
                    {item.label}
                  </Link>
                </Fragment>
              );
            })}
            {!dark && (
              <Link
                to="/help"
                onClick={() => setMoreOpen(false)}
                className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-foreground hover:bg-secondary/70"
              >
                <FileText className="size-4 shrink-0 text-primary" />
                Help & support
              </Link>
            )}
            <Button
              type="button"
              variant="outline"
              className="mt-2 w-full"
              onClick={() => {
                setMoreOpen(false);
                signOut();
                void navigate({ to: "/login" });
              }}
            >
              Sign out
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
