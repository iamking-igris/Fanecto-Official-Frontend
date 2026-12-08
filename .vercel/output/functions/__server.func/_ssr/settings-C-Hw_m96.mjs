import { g as Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as RoleGate } from "./role-gate-DAI3xFie.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-C-Hw_m96.js
var import_jsx_runtime = require_jsx_runtime();
function SettingsLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: [
			"student",
			"seeker",
			"landlord",
			"agent",
			"inspector",
			"admin"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-2xl pb-10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
		})
	});
}
//#endregion
export { SettingsLayout as component };
