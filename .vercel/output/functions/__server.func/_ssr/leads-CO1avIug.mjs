import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser, N as relativeTime, R as useFanecto } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/leads-CO1avIug.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const users = useFanecto((s) => s.users);
	const leads = useFanecto((s) => s.conversations.filter((c) => c.context === "rental" && c.participantIds.includes(user?.id ?? "")));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "Pipeline",
			title: "Leads",
			description: "Enquiries on homes you manage. Follow up in messages — do not move rent off Fanecto."
		}), leads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No open leads.",
			body: "When a seeker messages a listing you manage, it will appear here."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3",
			children: leads.map((c) => {
				const other = users.find((u) => c.participantIds.includes(u.id) && u.id !== user?.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "surface lift flex flex-wrap items-center justify-between gap-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: c.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								other?.displayName,
								" · ",
								relativeTime(c.updatedAt)
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/agent/messages",
							children: "Open"
						})
					})]
				}, c.id);
			})
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["agent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
