import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { l as Route$3 } from "./_ssr/router-CbD0nihp.mjs";
import { t as AgreementDetail } from "./_ssr/agreement-view-BbYwragk.mjs";
import { t as RoleGate } from "./_ssr/role-gate-D1aWYIGZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-xnkSCJvh.js
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function Comp() {
	const { id } = Route$3.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["landlord"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgreementDetail, {
			id,
			role: "landlord"
		})
	});
};
//#endregion
export { SplitComponent as component };
