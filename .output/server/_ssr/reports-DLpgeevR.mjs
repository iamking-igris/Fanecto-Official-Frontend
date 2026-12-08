import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, f as formatDate } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as InspectionPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reports-DLpgeevR.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const properties = useFanecto((s) => s.properties);
	const reports = useFanecto((s) => s.inspections.filter((i) => i.inspectorId === user?.id && i.report));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "Evidence",
			title: "Reports",
			description: "Physical observation only. These notes do not prove legal ownership or that utilities will stay on."
		}), reports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No reports filed yet.",
			body: "Complete a visit and write what you physically observed."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-4 sm:grid-cols-2",
			children: reports.map((i) => {
				const p = properties.find((x) => x.id === i.propertyId);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/inspector/inspections/$id",
					params: { id: i.id },
					className: "surface lift block h-full p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs uppercase tracking-[0.12em] text-muted-foreground",
							children: p?.area
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-display text-xl font-medium",
							children: p?.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 line-clamp-3 text-sm text-muted-foreground",
							children: i.report?.conditionSummary
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status }), i.report?.completedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-muted-foreground",
								children: formatDate(i.report.completedAt)
							}) : null]
						})
					]
				}) }, i.id);
			})
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["inspector"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
