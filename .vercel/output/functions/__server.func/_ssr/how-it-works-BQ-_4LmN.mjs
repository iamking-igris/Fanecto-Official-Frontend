import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { I as Eye, N as Handshake, c as Sparkles, d as ShieldCheck, j as House, n as Wallet } from "../_libs/lucide-react.mjs";
import { n as PublicShell } from "./router-Cm_ruYGr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/how-it-works-BQ-_4LmN.js
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	{
		n: "01",
		icon: House,
		title: "Discover homes",
		body: "Search listings by area, type and budget. Property cards carry inspection status and provider trust signals. Agent and inspector directories are not the homepage."
	},
	{
		n: "02",
		icon: ShieldCheck,
		title: "Understand who is listing",
		body: "Landlords can list directly. Agents are optional, and only verified agents can publish. Fanecto Verified is a separate badge awarded by Fanecto — not granted by uploading an ID or paying."
	},
	{
		n: "03",
		icon: Eye,
		title: "Inspect in person",
		body: "Choose an inspector and chat about timing and cost. The inspector sends a payment request; you pay only after you accept it. Payment doesn't give the inspector property access: the landlord or agent must still approve the visit. After completion, 20% stays with Fanecto and 80% is due to the inspector. The report is physical observation, not legal title verification."
	},
	{
		n: "04",
		icon: Handshake,
		title: "Connect",
		body: "Rental chats stay on Fanecto because of the 5% platform fee — repeated attempts to move payment off-platform are warned. Inspection chat opens before payment; roommate chat unlocks after the ₦3,000 connection fee."
	},
	{
		n: "05",
		icon: Wallet,
		title: "Transact",
		body: "Rent paid through Fanecto includes a 5% fee, shown before capture. Roommate posting is free; connecting costs ₦3,000. There are no agent subscription plans."
	},
	{
		n: "06",
		icon: Sparkles,
		title: "Reputation",
		body: "After a completed rental you may review the landlord or agent. After a completed inspection you may review the inspector. Roommate listings have no reviews."
	}
];
function HowItWorks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PublicShell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative isolate overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute inset-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=2000&q=80",
				alt: "",
				className: "h-full w-full object-cover"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-charcoal/60" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mx-auto max-w-6xl px-4 py-16 sm:py-24",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.2em] text-card/70",
					children: "How Fanecto works"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 max-w-3xl font-display text-4xl font-medium leading-[1.08] text-card sm:text-6xl",
					children: "The housing journey, in order."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-xl text-base text-card/80 sm:text-lg",
					children: "Fanecto is infrastructure around finding, inspecting and paying for a home — not a classifieds wall."
				})
			]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-12 sm:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeeTile, {
						label: "Rental through Fanecto",
						value: "5%",
						hint: "Shown before you pay"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeeTile, {
						label: "Inspection split",
						value: "20 / 80",
						hint: "After a completed visit"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeeTile, {
						label: "Roommate connection",
						value: "₦3,000",
						hint: "Paid by the person who connects"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-10 space-y-3 stagger-in",
				children: STEPS.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "surface grid gap-4 p-5 sm:grid-cols-[4.5rem_1fr] sm:items-start sm:gap-8 sm:p-7",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl tabular-nums text-primary",
						children: step.n
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2 text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(step.icon, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-2 font-display text-2xl font-medium",
							children: step.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground",
							children: step.body
						})
					] })]
				}) }, step.n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-12 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/properties",
						children: "Browse homes"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/register",
						children: "Create an account"
					})
				})]
			})
		]
	})] });
}
function FeeTile({ label, value, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "surface p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 font-display text-3xl",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: hint
			})
		]
	});
}
//#endregion
export { HowItWorks as component };
