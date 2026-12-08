import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, m as formatNaira } from "./store-CG2WkcED.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { i as PropertyPill } from "./status-pill-ARb55Gk4.mjs";
import { t as RoleGate } from "./role-gate-DAI3xFie.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties-BAab6wDM.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const properties = useFanecto((s) => s.properties);
	const users = useFanecto((s) => s.users);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			invert: true,
			kicker: "Marketplace",
			title: "Properties",
			description: "All inventory, including drafts and rented homes. Public search only shows published listings."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: properties.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/properties/$id",
						params: { id: p.id },
						className: "font-medium hover:underline",
						children: p.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-ops-foreground/50",
						children: [
							p.area,
							" · ",
							formatNaira(p.annualRent),
							" · ",
							users.find((u) => u.id === p.landlordId)?.displayName,
							p.agentId ? ` · ${users.find((u) => u.id === p.agentId)?.displayName}` : ""
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyPill, { status: p.status })]
			}, p.id))
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
