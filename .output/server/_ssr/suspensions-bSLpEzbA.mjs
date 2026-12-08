import { F as useFanecto } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/suspensions-bSLpEzbA.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const suspensions = useFanecto((s) => s.suspensions);
	const users = useFanecto((s) => s.users);
	const adminLift = useFanecto((s) => s.adminLift);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			invert: true,
			kicker: "Access",
			title: "Suspensions",
			description: "Restricted accounts cannot publish, inspect or receive new payouts until lifted."
		}), suspensions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No suspensions yet.",
			body: "Suspend a user from the Users queue to record one."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3",
			children: suspensions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "surface-ops p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						users.find((u) => u.id === s.targetUserId)?.displayName,
						" · ",
						s.status
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-ops-foreground/60",
						children: s.reason
					}),
					s.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						className: "mt-3",
						onClick: () => adminLift(s.targetUserId),
						children: "Lift"
					}) : null
				]
			}, s.id))
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
