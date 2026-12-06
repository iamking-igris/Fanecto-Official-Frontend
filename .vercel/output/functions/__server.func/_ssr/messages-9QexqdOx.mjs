import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { x as Route$67 } from "./router-CmIbgIsQ.mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as Inbox } from "./inbox-CTwrACkv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/messages-9QexqdOx.js
var import_jsx_runtime = require_jsx_runtime();
function MessagesRoute() {
	const { c } = Route$67.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { initialId: c })
	});
}
//#endregion
export { MessagesRoute as component };
