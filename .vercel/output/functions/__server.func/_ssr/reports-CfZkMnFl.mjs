import { F as useFanecto } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reports-CfZkMnFl.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const reports = useFanecto((s) => s.reports);
	const adminResolveReport = useFanecto((s) => s.adminResolveReport);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			invert: true,
			kicker: "Flags",
			title: "Reports",
			description: "User-submitted flags on listings, people or chats. Resolution is audited."
		}), reports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No reports.",
			body: "Flags from the marketplace will queue here."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3",
			children: reports.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "surface-ops p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: [
							r.targetType,
							" · ",
							r.status
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-ops-foreground/70",
						children: r.reason
					}),
					r.status === "open" || r.status === "reviewing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: async () => {
								const res = await adminResolveReport(r.id, "Resolved", "resolved");
								if (!res.ok) toast.error(res.error ?? "Could not resolve.");
								else toast.success("Report resolved.");
							},
							children: "Resolve"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: async () => {
								const res = await adminResolveReport(r.id, "Dismissed", "dismissed");
								if (!res.ok) toast.error(res.error ?? "Could not dismiss.");
								else toast.success("Report dismissed.");
							},
							children: "Dismiss"
						})]
					}) : null
				]
			}, r.id))
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
