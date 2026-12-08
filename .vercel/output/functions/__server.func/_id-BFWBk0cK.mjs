import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { d as Route$9 } from "./_ssr/router-CCUoQubx.mjs";
import { t as RoleGate } from "./_ssr/role-gate-DAI3xFie.mjs";
import { t as AgreementDetail } from "./_ssr/agreement-view-RBy0PwBm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-BFWBk0cK.js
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
