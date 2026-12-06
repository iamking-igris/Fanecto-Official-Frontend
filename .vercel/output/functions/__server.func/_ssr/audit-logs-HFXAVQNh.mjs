import { R as useFanecto, v as formatDateTime } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audit-logs-HFXAVQNh.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const logs = useFanecto((s) => s.auditLogs);
	const users = useFanecto((s) => s.users);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			invert: true,
			kicker: "Trace",
			title: "Audit logs",
			description: "Every verification, suspension and settlement is recorded with a reason."
		}), logs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No audit events yet.",
			body: "Actions from this console will appear here."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: logs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "surface-ops p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						formatDateTime(l.createdAt),
						" · ",
						users.find((u) => u.id === l.actorId)?.displayName ?? l.actorId
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-ops-foreground/70",
						children: [
							l.action,
							" → ",
							l.target
						]
					}),
					l.reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs text-ops-foreground/50",
						children: l.reason
					}) : null
				]
			}, l.id))
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
