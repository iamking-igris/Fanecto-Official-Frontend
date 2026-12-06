import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { _ as Route$28 } from "./router-CmIbgIsQ.mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as Inbox } from "./inbox-CTwrACkv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/messages-CXCWRdk5.js
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	const { c } = Route$28.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["landlord"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { initialId: c })
	});
}
//#endregion
export { Page as component };
