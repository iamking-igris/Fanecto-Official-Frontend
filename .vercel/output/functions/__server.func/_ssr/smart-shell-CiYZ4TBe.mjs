import { P as useCurrentFanectoUser } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as PublicShell } from "./router-Cm_ruYGr.mjs";
import { t as AppShell } from "./app-shell-BCBitL70.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/smart-shell-CiYZ4TBe.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Uses authenticated AppShell when the signed-in role is allowed,
* otherwise PublicShell. Keeps discovery pages usable by guests
* while students/seekers stay inside their workspace chrome.
*/
function SmartShell({ allow, children }) {
	const user = useCurrentFanectoUser();
	if (user && allow.includes(user.role)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
		role: user.role,
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children });
}
//#endregion
export { SmartShell as t };
