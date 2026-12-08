import { F as useFanecto } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-CsL1x-Hl.js
var import_jsx_runtime = require_jsx_runtime();
var LOCKED = [
	{
		label: "Rental platform fee",
		value: "5% of gross rent, shown before capture"
	},
	{
		label: "Inspection split",
		value: "20% Fanecto / 80% inspector after completion"
	},
	{
		label: "Roommate connection",
		value: "₦3,000 paid by the person who wants to connect"
	},
	{
		label: "Agent subscriptions",
		value: "Not part of the product"
	},
	{
		label: "Payment provider",
		value: "Not configured — the backend records mock captures"
	}
];
function View() {
	const resetDemo = useFanecto((s) => s.resetDemo);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				invert: true,
				kicker: "Operations",
				title: "Settings",
				description: "Fees are locked product rules. This console does not let operations rewrite them."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: LOCKED.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "surface-ops px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium",
						children: row.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-ops-foreground/60",
						children: row.value
					})]
				}, row.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "surface-ops p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Clear local data"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-ops-foreground/60",
						children: "Clears everything this browser stores for the app — drafts, saved homes and dismissed prompts. Real records live in the backend, not on this device."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "mt-4",
						onClick: () => resetDemo(),
						children: "Clear local data"
					})
				]
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
