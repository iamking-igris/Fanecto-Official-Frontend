import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as PublicShell } from "./router-CmIbgIsQ.mjs";
import { t as AppShell } from "./app-shell-BihRShTu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/role-gate-B0pJdqln.js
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
				children: "This area is role-specific. Use the demo switcher or open the sign-in page to try a persona."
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
				". Switch persona from the header to open another workspace."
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
