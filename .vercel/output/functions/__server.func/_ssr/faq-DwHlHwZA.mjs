import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as PublicShell } from "./router-CmIbgIsQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/faq-DwHlHwZA.js
var import_jsx_runtime = require_jsx_runtime();
var FAQS = [
	{
		q: "Does Fanecto verify legal ownership of a property?",
		a: "No. Fanecto reviews identity, relevant business documents, and listing evidence. That is not a legal title guarantee. Always complete your own legal and document checks."
	},
	{
		q: "What is the rental platform fee?",
		a: "When rent is paid through Fanecto, a 5% platform fee is calculated on the annual rent and shown before you pay. It does not appear as a separate service charge on the landlord listing form."
	},
	{
		q: "Do I need an agent to list or rent?",
		a: "No. Landlords can list directly. Agents are optional and must be verified before publishing. Any agent commission is agreed between landlord and agent and is separate from Fanecto’s 5% fee."
	},
	{
		q: "How do roommate connections work?",
		a: "Posting a roommate listing is free. The person who wants to connect pays ₦3,000 once. After payment, chat unlocks. There are no roommate reviews."
	},
	{
		q: "What does a physical inspection cover?",
		a: "An inspector visits the property and files a structured report on condition, utilities and how the unit compares to the listing. It is not legal title verification or a guarantee of safety or ownership."
	},
	{
		q: "When can I message an inspector?",
		a: "Right after you choose one. Chat is open before payment; you only pay after accepting their payment request."
	},
	{
		q: "How is the inspection fee split?",
		a: "80% goes to the inspector and 20% to Fanecto. The fee amount is shown before you pay."
	},
	{
		q: "Can landlords update availability manually?",
		a: "Yes. Total units and available units can be updated. Occupied is derived as total minus available. Changes are recorded in availability history."
	}
];
function FaqPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-12 sm:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-primary",
				children: "FAQ"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl",
				children: "Common questions"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-muted-foreground",
				children: "Straight answers about fees, trust signals and how Fanecto works."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "mt-10 space-y-4",
				children: FAQS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "font-semibold",
						children: f.q
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "mt-2 text-sm text-muted-foreground",
						children: f.a
					})]
				}, f.q))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/contact",
						children: "Contact support"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/pricing",
						children: "View pricing"
					})
				})]
			})
		]
	}) });
}
//#endregion
export { FaqPage as component };
