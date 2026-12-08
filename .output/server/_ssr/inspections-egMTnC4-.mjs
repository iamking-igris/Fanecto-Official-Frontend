import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira, p as formatDateTime, y as inspectionSplit } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as InspectionPill } from "./status-pill-VplHerQ-.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inspections-egMTnC4-.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const properties = useFanecto((s) => s.properties);
	const users = useFanecto((s) => s.users);
	const inspections = useFanecto((s) => s.inspections.filter((i) => i.inspectorId === user?.id));
	const filtered = (0, import_react.useMemo)(() => {
		return inspections.filter((i) => {
			if (filter === "new") return [
				"awaiting_confirmation",
				"paid",
				"requested"
			].includes(i.status);
			if (filter === "awaiting_auth") return i.status === "awaiting_property_authorization";
			if (filter === "upcoming") return [
				"confirmed",
				"scheduled",
				"in_progress"
			].includes(i.status);
			if (filter === "completed") return [
				"report_ready",
				"completed",
				"settlement_pending",
				"settled"
			].includes(i.status);
			if (filter === "declined") return [
				"declined",
				"access_declined",
				"cancelled"
			].includes(i.status);
			return true;
		});
	}, [inspections, filter]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Jobs",
				title: "Inspection requests",
				description: "Accept or decline paid requests. Submit a report only after the physical visit. Payout becomes eligible after report submission."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					{
						id: "all",
						label: "All"
					},
					{
						id: "new",
						label: "New"
					},
					{
						id: "awaiting_auth",
						label: "Awaiting auth"
					},
					{
						id: "upcoming",
						label: "Upcoming"
					},
					{
						id: "completed",
						label: "Completed"
					},
					{
						id: "declined",
						label: "Declined"
					}
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(t.id),
					className: cn("min-h-10 rounded-full px-4 text-sm font-medium transition-colors", filter === t.id ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"),
					children: t.label
				}, t.id))
			}),
			filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No inspections in this filter."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: filtered.map((i) => {
					const p = properties.find((x) => x.id === i.propertyId);
					const client = users.find((u) => u.id === i.seekerId);
					const split = inspectionSplit(i.fee);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium",
											children: p?.title ?? i.id
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											p?.area,
											" · ",
											client?.displayName
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: i.scheduledAt ? formatDateTime(i.scheduledAt) : "Schedule TBC"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-sm tabular-nums",
										children: [
											formatNaira(i.fee),
											" inspection · You ",
											formatNaira(split.inspector),
											" after 20%"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/inspector/inspections/$id",
									params: { id: i.id },
									children: "View"
								})
							})]
						})
					}, i.id);
				})
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["inspector"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
