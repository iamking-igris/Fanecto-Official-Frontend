import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { o as Star } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stars-CgoZnYLB.js
var import_jsx_runtime = require_jsx_runtime();
function Stars({ value = 0, count, size = "sm" }) {
	const rounded = Math.round(value);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 text-muted-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "inline-flex",
				children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: cn(size === "sm" ? "size-3.5" : "size-4", i < rounded ? "fill-primary text-primary" : "text-border") }, i))
			}),
			value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs tabular-nums",
				children: value.toFixed(1)
			}) : null,
			typeof count === "number" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs",
				children: [
					"(",
					count,
					")"
				]
			}) : null
		]
	});
}
//#endregion
export { Stars as t };
