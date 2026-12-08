import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { F as useFanecto, a as ROLE_LABEL } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { a as VerificationPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as FanectoVerifiedBadge } from "./badges-BR2sVah-.mjs";
import { t as ReasonDialog } from "./reason-dialog-BDt7bRwu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/users-CdpR4eGl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const users = useFanecto((s) => s.users);
	const adminSuspend = useFanecto((s) => s.adminSuspend);
	const adminLift = useFanecto((s) => s.adminLift);
	const [q, setQ] = (0, import_react.useState)("");
	const [target, setTarget] = (0, import_react.useState)(null);
	const rows = (0, import_react.useMemo)(() => users.filter((u) => `${u.displayName} ${u.email} ${u.role}`.toLowerCase().includes(q.toLowerCase())), [users, q]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				invert: true,
				kicker: "Directory",
				title: "Users",
				description: "Identity numbers stay private. Suspend with a reason — the action is audited."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				className: "max-w-sm bg-ops-foreground/5",
				placeholder: "Search name, email or role",
				value: q,
				onChange: (e) => setQ(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden overflow-x-auto md:block",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-xs text-ops-foreground/50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2",
								children: "Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Role" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Verification" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-ops-foreground/10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-3",
								children: [u.displayName, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, {
									user: u,
									compact: true
								}) })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: ROLE_LABEL[u.role] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationPill, { status: u.verificationStatus }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "text-right",
								children: u.accountStatus === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setTarget(u.id),
									children: "Suspend"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "secondary",
									onClick: () => adminLift(u.id),
									children: "Lift"
								})
							})
						]
					}, u.id)) })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3 md:hidden",
				children: rows.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "surface-ops p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: u.displayName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-ops-foreground/50",
							children: ROLE_LABEL[u.role]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationPill, { status: u.verificationStatus }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, {
								user: u,
								compact: true
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3",
							children: u.accountStatus === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => setTarget(u.id),
								children: "Suspend"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "secondary",
								onClick: () => adminLift(u.id),
								children: "Lift"
							})
						})
					]
				}, u.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReasonDialog, {
				open: Boolean(target),
				onOpenChange: () => setTarget(null),
				title: "Suspend account",
				description: "Record a reason. This action is audited.",
				confirmLabel: "Suspend",
				onConfirm: (reason) => target && adminSuspend(target, reason)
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
