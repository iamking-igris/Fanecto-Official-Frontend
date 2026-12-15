import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as RoleGate } from "./role-gate-BwFlFkVl.mjs";
import { n as AgreementList } from "./agreement-view-BSzygHij.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agreements-CDLoaLPY.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgreementList, { role: "admin" })
});
//#endregion
export { SplitComponent as component };
