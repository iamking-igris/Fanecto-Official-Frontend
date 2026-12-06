import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { F as useFanecto, a as ROLE_LABEL } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { a as VerificationPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as ReasonDialog } from "./reason-dialog-BDt7bRwu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verification-Dbue-H1C.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const users = useFanecto((s) => s.users.filter((u) => [
		"pending",
		"rejected",
		"verified"
	].includes(u.verificationStatus)));
	const records = useFanecto((s) => s.verifications);
	const adminSetVerification = useFanecto((s) => s.adminSetVerification);
	const adminToggleFanectoVerified = useFanecto((s) => s.adminToggleFanectoVerified);
	const [rejectId, setRejectId] = (0, import_react.useState)(null);
	const [badgeId, setBadgeId] = (0, import_react.useState)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				invert: true,
				kicker: "Trust",
				title: "Verification queue",
				description: "National ID remains private. Approving verification is not the same as awarding Fanecto Verified."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: users.map((u) => {
					const rec = records.find((r) => r.userId === u.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "surface-ops p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-medium",
									children: [
										u.displayName,
										" · ",
										ROLE_LABEL[u.role]
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationPill, { status: u.verificationStatus })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-xs text-ops-foreground/50",
									children: [
										"ID on file: ",
										rec?.hasIdOnFile ? "yes (hidden)" : "no",
										" · Phone on file:",
										" ",
										rec?.phoneOnFile ? "yes" : "no"
									]
								}),
								rec?.reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-destructive",
									children: rec.reason
								}) : null
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										onClick: () => adminSetVerification(u.id, "verified"),
										children: "Approve"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => setRejectId(u.id),
										children: "Reject / resubmit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "secondary",
										onClick: () => setBadgeId(u.id),
										children: u.fanectoVerified ? "Revoke badge" : "Award Fanecto Verified"
									})
								]
							})]
						})
					}, u.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReasonDialog, {
				open: Boolean(rejectId),
				onOpenChange: () => setRejectId(null),
				title: "Reject verification",
				description: "Explain what to resubmit. Never display ID numbers in public UI.",
				onConfirm: (reason) => rejectId && adminSetVerification(rejectId, "rejected", reason)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReasonDialog, {
				open: Boolean(badgeId),
				onOpenChange: () => setBadgeId(null),
				title: "Fanecto Verified",
				description: "This designation is discretionary. Record why it is awarded or revoked.",
				onConfirm: (reason) => {
					if (!badgeId) return;
					const u = useFanecto.getState().users.find((x) => x.id === badgeId);
					adminToggleFanectoVerified(badgeId, !u?.fanectoVerified, reason);
				}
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
