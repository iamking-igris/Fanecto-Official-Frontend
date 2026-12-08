import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { a as VerificationPill, i as PropertyPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { i as StatCard, n as SoftItem, r as SoftList, t as Section } from "./kit-DODN4fT_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/landlord-0F9GXAOf.js
var import_jsx_runtime = require_jsx_runtime();
function LandlordHome() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["landlord"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
	});
}
function View() {
	const user = useCurrentFanectoUser();
	const properties = useFanecto((s) => s.properties.filter((p) => p.landlordId === user?.id));
	const enquiries = useFanecto((s) => s.conversations.filter((c) => c.context === "rental" && c.participantIds.includes(user?.id ?? "")));
	const inspections = useFanecto((s) => s.inspections.filter((i) => properties.some((p) => p.id === i.propertyId)));
	const agreements = useFanecto((s) => s.agreements.filter((a) => a.landlordId === user?.id));
	const gross = useFanecto((s) => s.payments.filter((p) => p.kind === "rental" && p.landlordId === user?.id)).reduce((a, p) => a + p.grossRent, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Landlord",
				title: `Hello, ${user?.firstName}.`,
				description: "List directly. Agents are optional. Fanecto Verified is awarded separately from identity verification.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/landlord/properties/new",
						children: "List a property"
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-muted-foreground",
						children: "Verification"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationPill, { status: user?.verificationStatus ?? "unverified" }),
					user?.verificationStatus !== "verified" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/landlord/verification",
							children: "Complete verification"
						})
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Properties",
						value: properties.length,
						href: "/landlord/properties"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Enquiries",
						value: enquiries.length,
						href: "/landlord/messages"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Inspections",
						value: inspections.length,
						href: "/landlord/inspections"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Rent captured",
						value: formatNaira(gross),
						href: "/landlord/payments"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Your listings",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/landlord/properties",
					className: "text-sm text-primary",
					children: "Manage"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SoftList, { children: properties.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SoftItem, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/properties/$id",
					params: { id: p.id },
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-sm font-medium",
						children: p.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							p.area,
							" · ",
							formatNaira(p.annualRent)
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyPill, { status: p.status })] }, p.id)) })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Agent agreements",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/landlord/agreements",
					className: "text-sm text-primary",
					children: "All"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2 text-sm",
					children: agreements.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface px-4 py-3",
						children: [
							a.commissionValue,
							a.commissionType === "percent" ? "%" : "",
							" · ",
							a.status
						]
					}, a.id))
				})
			})
		]
	});
}
//#endregion
export { LandlordHome as component };
