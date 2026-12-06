import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, k as relativeTime, m as formatNaira } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as FanectoVerifiedBadge } from "./badges-BR2sVah-.mjs";
import { a as VerificationPill, i as PropertyPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { i as StatCard, n as SoftItem, r as SoftList, t as Section } from "./kit-DODN4fT_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agent-BL4AtTIu.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const listings = useFanecto((s) => s.properties.filter((p) => p.agentId === user?.id));
	const leads = useFanecto((s) => s.conversations.filter((c) => c.context === "rental" && c.participantIds.includes(user?.id ?? "")));
	const agreements = useFanecto((s) => s.agreements.filter((a) => a.agentId === user?.id));
	const canPublish = user?.verificationStatus === "verified" && user.accountStatus === "active";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Agent workspace",
				title: user?.displayName ?? "Agent",
				description: "No subscription plans. You publish only when verified and authorised by a landlord. Commission is negotiated on Fanecto.",
				actions: canPublish ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/agent/properties/new",
						children: "New listing"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/agent/verification",
						children: "Verification required"
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, { user }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationPill, { status: user?.verificationStatus ?? "unverified" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Listings",
						value: listings.length,
						href: "/agent/properties"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Open leads",
						value: leads.length,
						href: "/agent/leads"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Agreements",
						value: agreements.length,
						href: "/agent/agreements"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Leads",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/agent/leads",
					className: "text-sm text-primary",
					children: "All leads"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: leads.slice(0, 4).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface flex items-center justify-between gap-3 px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-medium",
								children: c.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: relativeTime(c.updatedAt)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/agent/messages",
								children: "Open"
							})
						})]
					}, c.id))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Managed inventory",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SoftList, { children: listings.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SoftItem, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-sm font-medium",
						children: p.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: formatNaira(p.annualRent)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyPill, { status: p.status })] }, p.id)) })
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["agent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
