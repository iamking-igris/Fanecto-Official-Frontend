import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { B as CircleCheck } from "../_libs/lucide-react.mjs";
import { n as PublicShell } from "./router-Cm_ruYGr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pricing-CsSGO1LS.js
var import_jsx_runtime = require_jsx_runtime();
function PricingPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-6xl px-4 py-12 sm:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-primary",
				children: "Pricing"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 max-w-2xl font-display text-4xl font-medium tracking-tight sm:text-5xl",
				children: "Transparent fees. No subscription tiers."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 max-w-2xl text-sm text-muted-foreground sm:text-base",
				children: "Fanecto charges only when a transaction moves through the platform. There are no agent subscription plans and no hidden service charge on the property listing form."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-12 grid gap-6 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
						title: "Rental through Fanecto",
						price: "5%",
						unit: "of annual rent",
						points: [
							"Itemised before you pay",
							"Listing form shows annual rent only",
							"Agent commission (if any) is separate",
							"No Fanecto wallet or stored balance"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
						title: "Roommate connection",
						price: "₦3,000",
						unit: "one-time fee",
						highlight: true,
						points: [
							"Posting a roommate listing is free",
							"The person who connects pays",
							"Chat first, pay after you accept a quote",
							"No roommate reviews or subscriptions"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
						title: "Physical inspection",
						price: "Per job",
						unit: "fee set per inspector",
						points: [
							"Chat opens before payment; pay after you accept a request",
							"80% to inspector · 20% to Fanecto",
							"Structured condition report",
							"Not a legal title verification"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-12 rounded-3xl bg-secondary/50 p-6 sm:p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl font-medium",
					children: "What is not charged"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 size-4 shrink-0 text-primary" }), " Browsing and searching homes"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 size-4 shrink-0 text-primary" }), " Creating a student or seeker account"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 size-4 shrink-0 text-primary" }), " Posting a roommate listing"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "mt-0.5 size-4 shrink-0 text-primary" }), " Landlord listing form (no platform fee line)"]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-center text-xs text-muted-foreground",
				children: "Fanecto does not claim legal ownership or title verification from uploaded documents. Always do your own legal due diligence."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex flex-wrap justify-center gap-3",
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
						to: "/how-it-works",
						children: "How it works"
					})
				})]
			})
		]
	}) });
}
function PriceCard({ title, price, unit, points, highlight }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-col rounded-3xl p-6 shadow-[var(--shadow-border)] ${highlight ? "bg-charcoal text-card" : "bg-card"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `text-xs font-semibold uppercase tracking-[0.12em] ${highlight ? "text-card/60" : "text-muted-foreground"}`,
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 font-display text-4xl font-medium tracking-tight",
				children: price
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `mt-1 text-sm ${highlight ? "text-card/70" : "text-muted-foreground"}`,
				children: unit
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 flex-1 space-y-2.5",
				children: points.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: `mt-0.5 size-4 shrink-0 ${highlight ? "text-card/80" : "text-primary"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: highlight ? "text-card/90" : "text-muted-foreground",
						children: p
					})]
				}, p))
			})
		]
	});
}
//#endregion
export { PricingPage as component };
