import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { L as useCurrentFanectoUser, R as useFanecto, v as formatDateTime } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/support-CljeTRWw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ARTICLES = [
	{
		id: "a-rent-fee",
		category: "Payments",
		title: "How the 5% rental fee works",
		body: "When you pay rent through Fanecto, a 5% platform fee is added to the rent amount. This fee does not apply to inspection payments or the ₦3,000 roommate connection fee."
	},
	{
		id: "a-inspection",
		category: "Inspections",
		title: "Booking and paying for an inspection",
		body: "Choose an inspector and chat about timing and cost. The inspector sends a payment request; you pay only after you accept it. Payment doesn't give the inspector property access: the landlord or agent must still approve the visit."
	},
	{
		id: "a-roommate",
		category: "Roommates",
		title: "Roommate posts and the ₦3,000 connection fee",
		body: "Creating a roommate post is free. Paying ₦3,000 lets you send a connection request and chat while the request is pending. Payment does not guarantee the other student will accept. There are no public roommate reviews."
	},
	{
		id: "a-messages",
		category: "Messages",
		title: "Keeping rental chats on Fanecto",
		body: "For rentals, keep payment on Fanecto so the 5% fee and transaction record stay clear. Mentioning WhatsApp is not automatically a violation, but moving a Fanecto rental payment off-platform can trigger review."
	},
	{
		id: "a-verify",
		category: "Account",
		title: "Identity verification vs Fanecto Verified",
		body: "Basic identity verification and Fanecto Verified are different. Fanecto Verified is awarded by Fanecto after review — it is not automatic and does not prove legal ownership of a property."
	},
	{
		id: "a-report",
		category: "Payments",
		title: "Reporting a payment issue",
		body: "Use this Help page or Payments to describe the problem and include a transaction reference if you have one. Your request stays on this device only — nothing is emailed to a support team yet."
	}
];
var CATEGORIES = [
	"All",
	"Payments",
	"Inspections",
	"Roommates",
	"Messages",
	"Account"
];
function SupportRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SupportPage, {})
	});
}
function SupportPage() {
	const user = useCurrentFanectoUser();
	const tickets = useFanecto((s) => s.supportTickets.filter((t) => t.userId === user?.id));
	const submit = useFanecto((s) => s.submitSupportTicket);
	const [q, setQ] = (0, import_react.useState)("");
	const [cat, setCat] = (0, import_react.useState)("All");
	const [openId, setOpenId] = (0, import_react.useState)(null);
	const [category, setCategory] = (0, import_react.useState)("Payments");
	const [subject, setSubject] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [relatedRef, setRelatedRef] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)({});
	const filtered = (0, import_react.useMemo)(() => {
		return ARTICLES.filter((a) => {
			if (cat !== "All" && a.category !== cat) return false;
			if (!q.trim()) return true;
			return `${a.title} ${a.body} ${a.category}`.toLowerCase().includes(q.toLowerCase());
		});
	}, [q, cat]);
	function onSubmit(e) {
		e.preventDefault();
		const next = {};
		if (!subject.trim()) next.subject = "Subject is required";
		if (!description.trim()) next.description = "Description is required";
		if (description.trim().length > 0 && description.trim().length < 20) next.description = "Please add a bit more detail (at least 20 characters)";
		setErrors(next);
		if (Object.keys(next).length) return;
		const res = submit({
			category,
			subject,
			description,
			relatedRef: relatedRef || void 0
		});
		if (!res.ok) {
			toast.error(res.error ?? "Could not submit");
			return;
		}
		toast.success(`Request submitted · ${res.id}`);
		setSubject("");
		setDescription("");
		setRelatedRef("");
		setErrors({});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Support",
				title: "Help & Support",
				description: "Answers for payments, inspections, roommates and your account. Submit a request below — tickets stay on this device until the backend is connected."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Search help articles…",
						className: "max-w-md"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-1.5",
						children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCat(c),
							className: cn("rounded-full px-3 py-1 text-xs font-medium", cat === c ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"),
							children: c
						}, c))
					}),
					filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "No matching articles",
						body: "Try another search or category."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: filtered.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl border border-border bg-card",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "w-full px-4 py-3 text-left",
								onClick: () => setOpenId(openId === a.id ? null : a.id),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",
									children: a.category
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: a.title
								})]
							}), openId === a.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "border-t border-border px-4 py-3 text-sm leading-relaxed text-muted-foreground",
								children: a.body
							}) : null]
						}, a.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-2xl border border-border bg-card p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "Submit a request"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Do not include passwords, card numbers, bank PINs or National ID numbers. This is a simulated ticket for the demo."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "cat",
							children: "Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "cat",
							className: "mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							children: [CATEGORIES.filter((c) => c !== "All").map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c,
								children: c
							}, c)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Other",
								children: "Other"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "subject",
								children: "Subject"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "subject",
								className: "mt-1.5",
								value: subject,
								onChange: (e) => setSubject(e.target.value)
							}),
							errors.subject ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-destructive",
								children: errors.subject
							}) : null
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "desc",
								children: "Description"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								id: "desc",
								className: "mt-1.5 min-h-28",
								value: description,
								onChange: (e) => setDescription(e.target.value),
								placeholder: "Describe what happened and what you expected…"
							}),
							errors.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-destructive",
								children: errors.description
							}) : null
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ref",
							children: "Related reference (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "ref",
							className: "mt-1.5",
							value: relatedRef,
							onChange: (e) => setRelatedRef(e.target.value),
							placeholder: "e.g. FCT-INS-88421"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Submit request"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "My requests"
				}), tickets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "You have not submitted any requests yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: tickets.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-border bg-card px-4 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-baseline justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: t.subject
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs capitalize text-muted-foreground",
									children: t.status.replace("_", " ")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									t.id,
									" · ",
									t.category,
									" · ",
									formatDateTime(t.createdAt)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: t.description
							}),
							t.relatedRef ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: ["Ref: ", t.relatedRef]
							}) : null
						]
					}, t.id))
				})]
			})
		]
	});
}
//#endregion
export { SupportRoute as component };
