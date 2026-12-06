import { L as useCurrentFanectoUser, R as useFanecto, _ as formatDate, y as formatNaira } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { r as PaymentPill } from "./status-pill-Dm4MIIdb.mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { i as StatCard } from "./kit-DODN4fT_.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments-CKlgQjpA.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const payments = useFanecto((s) => s.payments.filter((p) => p.kind === "rental" && p.landlordId === user?.id));
	const gross = payments.reduce((a, p) => a + p.grossRent, 0);
	const fees = payments.reduce((a, p) => a + p.fanectoFee, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Money",
				title: "Payments",
				description: "Rent paid through Fanecto includes a 5% platform fee, itemised before capture. Not described as legal escrow."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					label: "Gross rent captured",
					value: formatNaira(gross)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					label: "Fanecto 5%",
					value: formatNaira(fees)
				})]
			}),
			payments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No rent captured yet.",
				body: "When a seeker pays through Fanecto, the split will list here."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "surface flex flex-wrap items-center justify-between gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: p.reference
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							formatDate(p.createdAt),
							" · Rent ",
							formatNaira(p.grossRent),
							" · fee ",
							formatNaira(p.fanectoFee)
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPill, { status: p.status })]
				}, p.id))
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["landlord"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
