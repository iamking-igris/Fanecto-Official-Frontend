import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { S as Route$68 } from "./router-Cm_ruYGr.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as Inbox } from "./inbox-Dgkqflb7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/messages-C8Fz0Cij.js
var import_jsx_runtime = require_jsx_runtime();
function MessagesRoute() {
	const { c } = Route$68.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { initialId: c })
	});
}
//#endregion
export { MessagesRoute as component };
