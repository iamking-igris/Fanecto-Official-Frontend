import { F as useFanecto, p as formatDateTime } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { i as StatCard, t as Section } from "./kit-DODN4fT_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-DOtaSQT2.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const users = useFanecto((s) => s.users);
	const properties = useFanecto((s) => s.properties);
	const pendingVer = useFanecto((s) => s.users.filter((u) => u.verificationStatus === "pending"));
	const inspections = useFanecto((s) => s.inspections.filter((i) => [
		"paid",
		"scheduled",
		"in_progress",
		"disputed"
	].includes(i.status)));
	const payIssues = useFanecto((s) => s.payments.filter((p) => [
		"disputed",
		"failed",
		"settlement_pending"
	].includes(p.status)));
	const reports = useFanecto((s) => s.reports.filter((r) => r.status === "open" || r.status === "reviewing"));
	const suspensions = useFanecto((s) => s.suspensions.filter((x) => x.status === "active"));
	const audit = useFanecto((s) => s.auditLogs.slice(0, 6));
	const auditCount = useFanecto((s) => s.auditLogs.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				invert: true,
				kicker: "Operations",
				title: "Fanecto control",
				description: "Internal console. Identity data stays private. Fanecto Verified is awarded here, not bought."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Users",
						value: users.length,
						href: "/admin/users"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Properties",
						value: properties.length,
						href: "/admin/properties"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Pending verification",
						value: pendingVer.length,
						href: "/admin/verification"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Active inspections",
						value: inspections.length,
						href: "/admin/inspections"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Payment issues",
						value: payIssues.length,
						href: "/admin/payments"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Open reports",
						value: reports.length,
						href: "/admin/reports"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Suspensions",
						value: suspensions.length,
						href: "/admin/suspensions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						invert: true,
						label: "Audit events",
						value: auditCount,
						href: "/admin/audit-logs"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Recent audit",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: audit.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface-ops px-4 py-3 text-sm text-ops-foreground/80",
						children: [
							formatDateTime(a.createdAt),
							" · ",
							a.action,
							" · ",
							a.target
						]
					}, a.id))
				})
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
