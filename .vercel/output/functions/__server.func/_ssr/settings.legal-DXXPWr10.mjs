import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { V as ChevronRight } from "../_libs/lucide-react.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { a as SettingsSection, r as SettingsBack } from "./settings-ui-CGtHuC8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.legal-DXXPWr10.js
var import_jsx_runtime = require_jsx_runtime();
function LegalSettings() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBack, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Legal & privacy",
				description: "Full policy text is still pending legal review. The public pages stay available."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SettingsSection, {
				title: "Policies",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/terms",
					className: "flex items-center justify-between px-4 py-3.5 text-sm transition-colors hover:bg-secondary/40",
					children: ["Terms of use", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-muted-foreground" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/privacy",
					className: "flex items-center justify-between border-t border-border px-4 py-3.5 text-sm transition-colors hover:bg-secondary/40",
					children: ["Privacy", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-muted-foreground" })]
				})]
			})
		]
	});
}
//#endregion
export { LegalSettings as component };
