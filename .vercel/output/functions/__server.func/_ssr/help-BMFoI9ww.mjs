import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as PublicShell } from "./router-CmIbgIsQ.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/help-BMFoI9ww.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TOPICS = [
	{
		title: "Finding a home",
		body: "Use search and filters on Homes. Open a listing to see trust signals, request an inspection, then decide whether to pay rent through Fanecto."
	},
	{
		title: "Inspections",
		body: "Choose an inspector and chat about timing and cost. The inspector sends a payment request; you pay only after you accept it. Payment doesn't give the inspector property access: the landlord or agent must still approve the visit. After the visit, read the report. Inspection is about condition — not legal title."
	},
	{
		title: "Roommates",
		body: "Post free as a student. Connecting costs ₦3,000 for the seeker. Chat opens after payment. No roommate reviews."
	},
	{
		title: "Payments & fees",
		body: "Rent through Fanecto: 5% platform fee shown at checkout. Roommate connect: ₦3,000. Inspection: per-job fee, 80/20 split."
	},
	{
		title: "Verification",
		body: "Landlords, agents and inspectors submit identity evidence for review. Status can be pending, approved or rejected with a reason."
	},
	{
		title: "Account issues",
		body: "Use Settings when signed in. For suspension or access problems, contact support with your account email."
	}
];
function HelpPage() {
	const user = useCurrentFanectoUser();
	const [q, setQ] = (0, import_react.useState)("");
	const [sent, setSent] = (0, import_react.useState)(false);
	const filtered = TOPICS.filter((t) => !q || `${t.title} ${t.body}`.toLowerCase().includes(q.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-12 sm:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-primary",
				children: "Help & support"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl font-medium tracking-tight",
				children: "How can we help?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				className: "mt-6",
				value: q,
				onChange: (e) => setQ(e.target.value),
				placeholder: "Search help topics…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 space-y-3",
				children: [filtered.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: t.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: t.body
					})]
				}, t.title)), filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No topics match. Try another search or contact us below."
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-12 rounded-3xl border border-border bg-secondary/40 p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-medium",
						children: "Contact support"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: user ? `Signed in as ${user.displayName}. We’ll attach your role to the request.` : "Sign in for faster account-linked support, or send a message as a guest."
					}),
					sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm font-medium text-success",
						children: "Request submitted. We’ll follow up by email."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 space-y-3",
						onSubmit: (e) => {
							e.preventDefault();
							setSent(true);
							toast.success("Support request submitted.");
						},
						children: [
							!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "email",
								children: "Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "email",
								type: "email",
								required: true,
								className: "mt-1.5"
							})] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "subject",
								children: "Subject"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "subject",
								required: true,
								className: "mt-1.5",
								placeholder: "Brief summary"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "details",
								children: "Details"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "details",
								required: true,
								className: "mt-1.5",
								rows: 4
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Submit request"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex flex-wrap gap-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/faq",
						className: "text-primary hover:underline",
						children: "FAQ"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/contact",
						className: "text-primary hover:underline",
						children: "Contact"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/terms",
						className: "text-primary hover:underline",
						children: "Terms"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/privacy",
						className: "text-primary hover:underline",
						children: "Privacy"
					})
				]
			})
		]
	}) });
}
//#endregion
export { HelpPage as component };
