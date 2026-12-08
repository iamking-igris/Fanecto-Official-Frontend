import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as RoleGate } from "./role-gate-DAI3xFie.mjs";
import { t as ProfilePanel } from "./profile-panel--gClR3nt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-DDZyBGIn.js
var import_jsx_runtime = require_jsx_runtime();
function ProfileRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfilePanel, {})
	});
}
//#endregion
export { ProfileRoute as component };
