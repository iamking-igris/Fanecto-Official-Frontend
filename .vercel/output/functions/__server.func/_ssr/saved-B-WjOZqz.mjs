import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { R as useFanecto } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
import { t as PropertyCard } from "./property-card-BRH3iN6B.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/saved-B-WjOZqz.js
var import_jsx_runtime = require_jsx_runtime();
function SavedRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SavedPage, {})
	});
}
function SavedPage() {
	const saved = useFanecto((s) => s.properties.filter((p) => s.savedIds.includes(p.id)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "Shortlist",
			title: "Saved homes",
			description: "Hearts are saved on this device for now. Open a listing when you are ready to inspect."
		}), saved.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nothing saved yet.",
			body: "Tap the heart on a listing to keep it here. Saved homes stay on this device until the backend is connected.",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/properties",
					children: "Browse homes"
				})
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-6 sm:grid-cols-2 xl:grid-cols-3",
			children: saved.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }, p.id))
		})]
	});
}
//#endregion
export { SavedRoute as component };
