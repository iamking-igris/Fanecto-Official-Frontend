import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as useCurrentFanectoUser } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { a as WeekToggle } from "./kit-DODN4fT_.mjs";
import { t as Switch } from "./switch-bTtMeABZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/availability-pFeiVzku.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const [on, setOn] = (0, import_react.useState)(true);
	const [days, setDays] = (0, import_react.useState)({
		Mon: true,
		Tue: true,
		Wed: true,
		Thu: true,
		Fri: true,
		Sat: true,
		Sun: false
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "Calendar",
			title: "Availability",
			description: "Let seekers know you are taking new enquiries this week. This is a signal, not a booking system."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "surface p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center justify-between gap-3 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: on ? "Accepting enquiries" : "Away" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						checked: on,
						onCheckedChange: setOn
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
					children: "This week"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeekToggle, {
						value: days,
						onChange: setDays
					})
				}),
				user?.serviceAreas?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-muted-foreground",
					children: ["Areas: ", user.serviceAreas.join(", ")]
				}) : null
			]
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["agent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
