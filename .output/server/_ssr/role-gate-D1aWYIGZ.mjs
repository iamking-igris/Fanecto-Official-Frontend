import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as useCurrentFanectoUser } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as PublicShell } from "./router-CbD0nihp.mjs";
import { t as AppShell } from "./app-shell-DuxxZv0M.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/role-gate-D1aWYIGZ.js
var import_jsx_runtime = require_jsx_runtime();
function RoleGate({ allow, children }) {
	const user = useCurrentFanectoUser();
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-20",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Sign in to continue"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "This area is for a specific role. Sign in with your Fanecto account to open it."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					children: "Sign in"
				})
			})
		]
	}) });
	if (!allow.includes(user.role)) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AppShell, {
		role: user.role,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-3xl",
			children: "This page isn’t for this role"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-sm text-muted-foreground",
			children: [
				"You’re signed in as ",
				user.displayName,
				", whose account doesn’t have access to this workspace."
			]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		role: user.role,
		children
	});
}
//#endregion
export { RoleGate as t };
