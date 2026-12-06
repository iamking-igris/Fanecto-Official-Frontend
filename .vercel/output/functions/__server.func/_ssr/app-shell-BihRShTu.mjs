import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser, N as relativeTime, R as useFanecto, c as ROLE_LABEL, s as ROLE_HOME, w as initials } from "./store-Bc5K6yAV.mjs";
import { n as AvatarFallback$1, p as require_jsx_runtime, r as AvatarImage$1, t as Avatar$1 } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { C as Menu, D as LifeBuoy, F as FileText, J as Bell, N as Handshake, O as LayoutDashboard, S as MessageSquare, Y as Banknote, g as Search, i as UserRound, j as House, m as Settings, n as Wallet, r as Users, u as Shield, z as ClipboardCheck } from "../_libs/lucide-react.mjs";
import { C as Logo, a as SheetHeader, i as SheetContent, o as SheetTitle, r as Sheet, s as SheetTrigger } from "./router-CmIbgIsQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app-shell-BihRShTu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NotificationCenter({ dark }) {
	const user = useCurrentFanectoUser();
	const notifications = useFanecto((s) => s.notifications.filter((n) => n.recipientId === user?.id));
	const unread = notifications.filter((n) => !n.read).length;
	const markNotificationsRead = useFanecto((s) => s.markNotificationsRead);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		onOpenChange: (open) => {
			if (open && user) markNotificationsRead(user.id);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "icon",
				variant: "ghost",
				className: cn("relative", dark && "text-ops-foreground hover:bg-ops-foreground/10"),
				"aria-label": unread ? `${unread} unread notifications` : "Notifications",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "size-4" }), unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute right-2 top-2 size-1.5 rounded-full bg-primary" }) : null]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			className: cn(dark && "border-ops-foreground/10 bg-ops text-ops-foreground"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
				className: dark ? "text-ops-foreground" : void 0,
				children: "Alerts"
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 space-y-2",
				children: notifications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: cn("text-sm", dark ? "text-ops-foreground/60" : "text-muted-foreground"),
					children: "No alerts yet."
				}) : notifications.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: n.href ?? "/",
					className: cn("block rounded-xl px-3 py-3", dark ? "bg-ops-foreground/5 hover:bg-ops-foreground/10" : "bg-secondary hover:bg-muted", !n.read && "ring-1 ring-primary/30"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium",
							children: n.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("mt-0.5 text-xs", dark ? "text-ops-foreground/60" : "text-muted-foreground"),
							children: n.body
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("mt-1 text-[11px]", dark ? "text-ops-foreground/40" : "text-muted-foreground"),
							children: relativeTime(n.createdAt)
						})
					]
				}) }, n.id))
			})]
		})]
	});
}
var Avatar = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar$1, {
	ref,
	className: cn("relative flex size-10 shrink-0 overflow-hidden rounded-full", className),
	...props
}));
Avatar.displayName = Avatar$1.displayName;
var AvatarImage = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage$1, {
	ref,
	className: cn("aspect-square size-full object-cover", className),
	...props
}));
AvatarImage.displayName = AvatarImage$1.displayName;
var AvatarFallback = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback$1, {
	ref,
	className: cn("flex size-full items-center justify-center bg-secondary text-xs font-medium", className),
	...props
}));
AvatarFallback.displayName = AvatarFallback$1.displayName;
/** True if the conversation has a message from someone else newer than lastReadAt. */
function isConversationUnread(conv, userId, messages) {
	const lastRead = conv.lastReadAt?.[userId];
	const others = messages.filter((m) => m.conversationId === conv.id && m.senderId !== userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	if (!others.length) return false;
	if (!lastRead) return true;
	return others[0].createdAt > lastRead;
}
var NAV = {
	student: [
		{
			to: "/dashboard",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/properties",
			label: "Find home",
			icon: Search
		},
		{
			to: "/saved",
			label: "Saved",
			icon: House
		},
		{
			to: "/roommates",
			label: "Roommates",
			icon: Users
		},
		{
			to: "/inspections",
			label: "Inspections",
			icon: ClipboardCheck
		},
		{
			to: "/messages",
			label: "Messages",
			icon: MessageSquare
		},
		{
			to: "/payments",
			label: "Payments",
			icon: Wallet
		},
		{
			to: "/support",
			label: "Help & Support",
			icon: LifeBuoy
		},
		{
			to: "/settings",
			label: "Settings",
			icon: Settings
		},
		{
			to: "/profile",
			label: "Profile",
			icon: UserRound
		}
	],
	seeker: [
		{
			to: "/dashboard",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/properties",
			label: "Find home",
			icon: Search
		},
		{
			to: "/saved",
			label: "Saved",
			icon: House
		},
		{
			to: "/inspections",
			label: "Inspections",
			icon: ClipboardCheck
		},
		{
			to: "/messages",
			label: "Messages",
			icon: MessageSquare
		},
		{
			to: "/payments",
			label: "Payments",
			icon: Wallet
		},
		{
			to: "/support",
			label: "Help & Support",
			icon: LifeBuoy
		},
		{
			to: "/settings",
			label: "Settings",
			icon: Settings
		},
		{
			to: "/profile",
			label: "Profile",
			icon: UserRound
		}
	],
	landlord: [
		{
			to: "/landlord",
			label: "Overview",
			icon: LayoutDashboard
		},
		{
			to: "/landlord/properties",
			label: "Properties",
			icon: House
		},
		{
			to: "/landlord/inspections",
			label: "Inspections",
			icon: ClipboardCheck
		},
		{
			to: "/landlord/agents",
			label: "Agents",
			icon: Users
		},
		{
			to: "/landlord/agreements",
			label: "Agreements",
			icon: Handshake
		},
		{
			to: "/landlord/payments",
			label: "Payments",
			icon: Wallet
		},
		{
			to: "/landlord/messages",
			label: "Messages",
			icon: MessageSquare
		},
		{
			to: "/landlord/verification",
			label: "Verification",
			icon: Shield
		},
		{
			to: "/settings",
			label: "Settings",
			icon: Settings
		},
		{
			to: "/landlord/profile",
			label: "Profile",
			icon: UserRound
		}
	],
	agent: [
		{
			to: "/agent",
			label: "Overview",
			icon: LayoutDashboard
		},
		{
			to: "/agent/properties",
			label: "Listings",
			icon: House
		},
		{
			to: "/agent/leads",
			label: "Leads",
			icon: Users
		},
		{
			to: "/agent/inspections",
			label: "Inspections",
			icon: ClipboardCheck
		},
		{
			to: "/agent/agreements",
			label: "Agreements",
			icon: Handshake
		},
		{
			to: "/agent/availability",
			label: "Availability",
			icon: ClipboardCheck
		},
		{
			to: "/agent/payments",
			label: "Payments",
			icon: Banknote
		},
		{
			to: "/agent/messages",
			label: "Messages",
			icon: MessageSquare
		},
		{
			to: "/agent/verification",
			label: "Verification",
			icon: Shield
		},
		{
			to: "/settings",
			label: "Settings",
			icon: Settings
		},
		{
			to: "/agent/profile",
			label: "Profile",
			icon: UserRound
		}
	],
	inspector: [
		{
			to: "/inspector/dashboard",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/inspector/inspections",
			label: "Jobs",
			icon: ClipboardCheck
		},
		{
			to: "/inspector/messages",
			label: "Messages",
			icon: MessageSquare
		},
		{
			to: "/inspector/earnings",
			label: "Pay",
			icon: Banknote
		},
		{
			to: "/inspector/availability",
			label: "Availability",
			icon: ClipboardCheck
		},
		{
			to: "/inspector/payouts",
			label: "Payouts",
			icon: Banknote
		},
		{
			to: "/settings",
			label: "Settings",
			icon: Settings
		},
		{
			to: "/inspector/profile",
			label: "Profile",
			icon: UserRound
		}
	],
	admin: [
		{
			to: "/admin",
			label: "Overview",
			icon: LayoutDashboard
		},
		{
			to: "/admin/users",
			label: "Users",
			icon: Users
		},
		{
			to: "/admin/properties",
			label: "Properties",
			icon: House
		},
		{
			to: "/admin/verification",
			label: "Verification",
			icon: Shield
		},
		{
			to: "/admin/inspections",
			label: "Inspections",
			icon: ClipboardCheck
		},
		{
			to: "/admin/payments",
			label: "Payments",
			icon: Wallet
		},
		{
			to: "/admin/reviews",
			label: "Reviews",
			icon: FileText
		},
		{
			to: "/admin/reports",
			label: "Reports",
			icon: FileText
		},
		{
			to: "/admin/suspensions",
			label: "Suspensions",
			icon: Shield
		},
		{
			to: "/admin/agreements",
			label: "Agreements",
			icon: Handshake
		},
		{
			to: "/admin/audit-logs",
			label: "Audit",
			icon: FileText
		},
		{
			to: "/admin/settings",
			label: "Settings",
			icon: Settings
		}
	]
};
/** Primary bottom-nav destinations (max 4). Everything else opens in More. */
var MOBILE_PRIMARY = {
	student: [
		{
			to: "/dashboard",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/properties",
			label: "Homes",
			icon: Search
		},
		{
			to: "/roommates",
			label: "Roommates",
			icon: Users
		},
		{
			to: "/messages",
			label: "Inbox",
			icon: MessageSquare
		}
	],
	seeker: [
		{
			to: "/dashboard",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/properties",
			label: "Homes",
			icon: Search
		},
		{
			to: "/messages",
			label: "Inbox",
			icon: MessageSquare
		},
		{
			to: "/payments",
			label: "Payments",
			icon: Wallet
		}
	],
	landlord: [
		{
			to: "/landlord",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/landlord/properties",
			label: "Listings",
			icon: House
		},
		{
			to: "/landlord/messages",
			label: "Inbox",
			icon: MessageSquare
		},
		{
			to: "/landlord/payments",
			label: "Payments",
			icon: Wallet
		}
	],
	agent: [
		{
			to: "/agent",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/agent/properties",
			label: "Listings",
			icon: House
		},
		{
			to: "/agent/leads",
			label: "Leads",
			icon: Users
		},
		{
			to: "/agent/messages",
			label: "Inbox",
			icon: MessageSquare
		}
	],
	inspector: [
		{
			to: "/inspector/dashboard",
			label: "Home",
			icon: LayoutDashboard
		},
		{
			to: "/inspector/inspections",
			label: "Jobs",
			icon: ClipboardCheck
		},
		{
			to: "/inspector/messages",
			label: "Messages",
			icon: MessageSquare
		},
		{
			to: "/inspector/earnings",
			label: "Pay",
			icon: Banknote
		}
	],
	admin: [
		{
			to: "/admin",
			label: "Ops",
			icon: LayoutDashboard
		},
		{
			to: "/admin/verification",
			label: "Verify",
			icon: Shield
		},
		{
			to: "/admin/users",
			label: "Users",
			icon: Users
		},
		{
			to: "/admin/payments",
			label: "Pay",
			icon: Wallet
		}
	]
};
function isActivePath(pathname, to, home) {
	if (to === home) return pathname === to;
	return pathname === to || pathname.startsWith(to + "/");
}
function AppShell({ children, role }) {
	const user = useCurrentFanectoUser();
	const signOut = useFanecto((s) => s.signOut);
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const items = NAV[role];
	const primary = MOBILE_PRIMARY[role];
	const dark = role === "admin";
	const [moreOpen, setMoreOpen] = (0, import_react.useState)(false);
	const moreItems = (0, import_react.useMemo)(() => {
		const primaryTos = new Set(primary.map((p) => p.to));
		return items.filter((item) => !primaryTos.has(item.to));
	}, [items, primary]);
	const moreActive = moreItems.some((item) => isActivePath(pathname, item.to, ROLE_HOME[role]));
	const conversations = useFanecto((s) => s.conversations);
	const messages = useFanecto((s) => s.messages);
	const hasUnreadMessages = (0, import_react.useMemo)(() => {
		if (!user) return false;
		return conversations.some((conv) => conv.participantIds.includes(user.id) && isConversationUnread(conv, user.id, messages));
	}, [
		user,
		conversations,
		messages
	]);
	const isMessagesNav = (to) => to.includes("messages");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("min-h-dvh bg-background", dark && "bg-ops"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-dvh",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: cn("sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r lg:flex", dark ? "border-ops-foreground/10 bg-ops text-ops-foreground" : "border-border bg-card"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-16 items-center px-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {
								invert: dark,
								to: ROLE_HOME[role]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-3",
							children: items.map((item) => {
								const active = isActivePath(pathname, item.to, ROLE_HOME[role]);
								const Icon = item.icon;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: item.to,
									className: cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors", active ? dark ? "bg-ops-foreground/10 text-ops-foreground" : "bg-secondary text-foreground" : dark ? "text-ops-foreground/65 hover:bg-ops-foreground/5 hover:text-ops-foreground" : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative inline-flex size-5 shrink-0 items-center justify-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), isMessagesNav(item.to) && hasUnreadMessages ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute right-0 top-0 size-2 rounded-full bg-primary ring-2 ring-card",
											"aria-label": "Unread messages"
										}) : null]
									}), item.label]
								}, item.to);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: cn("border-t px-4 py-3 text-xs", dark ? "border-ops-foreground/10 text-ops-foreground/60" : "border-border text-muted-foreground"),
							children: ROLE_LABEL[role]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 flex-1 flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: cn("sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4", dark ? "border-ops-foreground/10 bg-ops/90 text-ops-foreground backdrop-blur" : "border-border bg-background/90 backdrop-blur"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex min-w-0 items-center gap-3 lg:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {
								invert: dark,
								wordmark: true,
								to: ROLE_HOME[role]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotificationCenter, { dark }), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Avatar, {
								className: "size-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
									src: user.avatar,
									alt: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarFallback, { children: initials(user.displayName) })]
							}) : null]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("page-enter flex-1 px-4 py-6 pb-28 lg:px-8 lg:pb-10", dark && "text-ops-foreground"),
						children: [user && user.accountStatus !== "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm",
							children: [
								"This account is ",
								user.accountStatus,
								". Eligible actions are limited."
							]
						}) : null, children]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: cn("fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t lg:hidden", "pb-[max(0.35rem,env(safe-area-inset-bottom))]", dark ? "border-ops-foreground/10 bg-ops text-ops-foreground" : "border-border bg-card"),
				children: [primary.map((item) => {
					const active = isActivePath(pathname, item.to, ROLE_HOME[role]);
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: item.to,
						className: cn("flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors duration-150", active ? "text-primary" : dark ? "text-ops-foreground/60" : "text-muted-foreground"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "relative inline-flex size-6 items-center justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("size-4 transition-transform duration-150", active && "scale-110") }), isMessagesNav(item.to) && hasUnreadMessages ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute right-0 top-0 size-2 rounded-full bg-primary ring-2 ring-card",
								"aria-label": "Unread messages"
							}) : null]
						}), item.label]
					}, item.to);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setMoreOpen(true),
					className: cn("flex min-h-14 flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors duration-150", moreActive || moreOpen ? "text-primary" : dark ? "text-ops-foreground/60" : "text-muted-foreground"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: cn("size-4 transition-transform duration-150", (moreActive || moreOpen) && "scale-110") }), "More"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: moreOpen,
				onOpenChange: setMoreOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "bottom",
					className: "max-h-[85dvh] rounded-t-3xl pb-[max(1rem,env(safe-area-inset-bottom))]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
						className: "text-left",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "More" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: user ? `${user.displayName} · ${ROLE_LABEL[role]}` : ROLE_LABEL[role]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid gap-1",
						children: [
							moreItems.map((item) => {
								const active = isActivePath(pathname, item.to, ROLE_HOME[role]);
								const Icon = item.icon;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: item.to,
									onClick: () => setMoreOpen(false),
									className: cn("flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors", active ? "bg-secondary text-foreground" : "text-foreground hover:bg-secondary/70"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "relative inline-flex size-5 shrink-0 items-center justify-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4 text-primary" }), isMessagesNav(item.to) && hasUnreadMessages ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "absolute right-0 top-0 size-2 rounded-full bg-primary ring-2 ring-card",
											"aria-label": "Unread messages"
										}) : null]
									}), item.label]
								}, item.to);
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/help",
								onClick: () => setMoreOpen(false),
								className: "flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-foreground hover:bg-secondary/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4 shrink-0 text-primary" }), "Help & support"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								className: "mt-2 w-full",
								onClick: () => {
									setMoreOpen(false);
									signOut();
								},
								children: "Sign out"
							})
						]
					})]
				})
			})
		]
	});
}
//#endregion
export { isConversationUnread as n, AppShell as t };
