import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto } from "./store-CG2WkcED.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { I as Eye, L as EyeOff, T as LogOut, u as Shield } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as endpointStatus } from "./contracts-TXv1QkUj.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { a as SettingsSection, r as SettingsBack, t as Field } from "./settings-ui-CGtHuC8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.security-CFz9TcQ8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SecuritySettings() {
	const signOut = useFanecto((s) => s.signOut);
	const resetDemo = useFanecto((s) => s.resetDemo);
	const navigate = useNavigate();
	const [pw, setPw] = (0, import_react.useState)("");
	const [pw2, setPw2] = (0, import_react.useState)("");
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	const [deleteOpen, setDeleteOpen] = (0, import_react.useState)(false);
	const passwordChangeReady = endpointStatus("auth.password.change") === "agreed";
	const accountDeleteReady = endpointStatus("auth.account.delete") === "agreed";
	function changePassword() {
		if (!passwordChangeReady) return;
		if (pw.length < 8) {
			toast.error("Use at least 8 characters");
			return;
		}
		if (pw !== pw2) {
			toast.error("Passwords do not match");
			return;
		}
		setPw("");
		setPw2("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBack, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Security",
				description: "Password and account deletion run through the backend — unavailable until that contract is live."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsSection, {
				title: "Password",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "New password",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: showPw ? "text" : "password",
									value: pw,
									onChange: (e) => setPw(e.target.value),
									autoComplete: "new-password",
									className: "pr-10"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground",
									onClick: () => setShowPw((s) => !s),
									"aria-label": showPw ? "Hide password" : "Show password",
									children: showPw ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Confirm password",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: showPw ? "text" : "password",
								value: pw2,
								onChange: (e) => setPw2(e.target.value),
								autoComplete: "new-password"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							size: "sm",
							variant: "outline",
							onClick: changePassword,
							disabled: !passwordChangeReady,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, { className: "mr-1.5 size-3.5" }), "Update password"]
						}),
						passwordChangeReady ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							role: "status",
							children: "Pending backend connection — password changes can’t be submitted yet."
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsSection, {
				title: "Session",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 p-4 sm:flex-row sm:flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: () => {
								signOut();
								toast.message("Signed out");
								navigate({ to: "/" });
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "mr-1.5 size-3.5" }), "Sign out"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "sm",
							onClick: () => {
								resetDemo();
								toast.message("Local data cleared");
							},
							children: "Clear local data"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "destructive",
							size: "sm",
							onClick: () => setDeleteOpen(true),
							children: "Delete account"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: deleteOpen,
				onOpenChange: setDeleteOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Delete account?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Deleting an account is a backend operation. Until the deletion contract is agreed, this request can’t be submitted — no data is removed and you stay signed in." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setDeleteOpen(false),
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					disabled: !accountDeleteReady,
					onClick: () => setDeleteOpen(false),
					children: "Confirm deletion"
				})] })] })
			})
		]
	});
}
//#endregion
export { SecuritySettings as component };
