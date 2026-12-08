import { F as useFanecto } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as Stars } from "./stars-CgoZnYLB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reviews-CnO5XG55.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const reviews = useFanecto((s) => s.reviews);
	const users = useFanecto((s) => s.users);
	const adminHideReview = useFanecto((s) => s.adminHideReview);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			invert: true,
			kicker: "Reputation",
			title: "Reviews",
			description: "One review per completed rental or inspection. Roommate listings have no reviews."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3",
			children: reviews.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "surface-ops p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { value: r.rating }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-ops-foreground/50",
							children: [
								r.targetRole,
								" · ",
								users.find((u) => u.id === r.targetUserId)?.displayName,
								" · ",
								r.status
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: r.text
					}),
					r.status === "visible" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						className: "mt-3",
						onClick: async () => {
							const res = await adminHideReview(r.id);
							if (!res.ok) toast.error(res.error ?? "Could not hide the review.");
							else toast.success("Review hidden.");
						},
						children: "Hide"
					}) : null
				]
			}, r.id))
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
