import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { b as Route$43 } from "./router-Cm_ruYGr.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as Inbox } from "./inbox-Dgkqflb7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/messages-DpwtF5E1.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	const { c } = Route$43.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["agent"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { initialId: c })
	});
}
//#endregion
export { Page as component };
