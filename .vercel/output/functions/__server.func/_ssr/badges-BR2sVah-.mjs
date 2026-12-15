import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { B as Eye, d as ShieldCheck, et as BadgeCheck } from "../_libs/lucide-react.mjs";
import { t as Badge } from "./badge-DHyGGw-6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/badges-BR2sVah-.js
var import_jsx_runtime = require_jsx_runtime();
function FanectoVerifiedBadge({ user, compact }) {
	if (!user?.fanectoVerified) return null;
	const label = user.role === "agent" ? "Fanecto Verified Agent" : user.role === "landlord" ? "Fanecto Verified Landlord" : user.role === "inspector" ? "Fanecto Verified Inspector" : "Fanecto Verified";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "verified",
		className: cn("gap-1", compact && "px-2"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "size-3" }), compact ? "Verified" : label]
	});
}
function InspectedBadge({ inspected }) {
	if (!inspected) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "inspected",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3" }), "Inspected by Fanecto"]
	});
}
function IdentityVerifiedBadge({ compact }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
		variant: "outline",
		className: "gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3 text-primary" }), compact ? "ID checked" : "Identity verified"]
	});
}
//#endregion
export { IdentityVerifiedBadge as n, InspectedBadge as r, FanectoVerifiedBadge as t };
