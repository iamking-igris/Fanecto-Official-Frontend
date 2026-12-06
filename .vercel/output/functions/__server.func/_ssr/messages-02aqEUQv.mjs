import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { v as Route$35 } from "./router-Cm_ruYGr.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as Inbox } from "./inbox-Dgkqflb7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/messages-02aqEUQv.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const { c } = Route$35.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Inbox, { initialId: c });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["inspector"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
