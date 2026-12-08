import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, m as formatNaira } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as InspectionPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inspections-BsMMs13e.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const inspections = useFanecto((s) => s.inspections);
	const properties = useFanecto((s) => s.properties);
	const users = useFanecto((s) => s.users);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			invert: true,
			kicker: "Trust",
			title: "Inspections",
			description: "Physical visits across the marketplace. Reports are observation, not legal title."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: inspections.map((i) => {
				const p = properties.find((x) => x.id === i.propertyId);
				const inspector = users.find((u) => u.id === i.inspectorId);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties/$id",
							params: { id: i.propertyId },
							className: "font-medium hover:underline",
							children: p?.title ?? i.propertyId
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-ops-foreground/50",
							children: [
								inspector?.displayName,
								" · ",
								formatNaira(i.fee),
								" · chat ",
								i.chatUnlocked ? "open" : "locked"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status })]
				}, i.id);
			})
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
