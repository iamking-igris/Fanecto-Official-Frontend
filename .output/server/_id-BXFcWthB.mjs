import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { d as Route$9 } from "./_ssr/router-CbD0nihp.mjs";
import { t as AgreementDetail } from "./_ssr/agreement-view-BbYwragk.mjs";
import { t as RoleGate } from "./_ssr/role-gate-D1aWYIGZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-BXFcWthB.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function Comp() {
	const { id } = Route$9.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["agent"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgreementDetail, {
			id,
			role: "agent"
		})
	});
};
//#endregion
export { SplitComponent as component };
