import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as PublicShell } from "./router-CmIbgIsQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/about-CAPORSzm.js
var import_jsx_runtime = require_jsx_runtime();
function AboutPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-12 sm:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-primary",
				children: "About"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl font-medium sm:text-5xl",
				children: "Less uncertainty around the housing journey."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4 text-[15px] leading-relaxed text-foreground/90",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Fanecto is a Nigerian proptech marketplace. It connects students and apartment seekers with landlords and verified agents, and it gives inspectors a structured way to visit a home, document what they see, and get paid." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Trust on Fanecto is layered on purpose. Identity verification is private. Fanecto Verified is discretionary. A physical inspection is evidence of condition. None of those, on their own, prove legal ownership of a property." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Fanecto is built for the Nigerian housing journey — campus areas, annual rents, inspections before commitment, and fees that are shown before money moves." })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Rental fee",
						value: "5%"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Inspection split",
						value: "20 / 80"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fact, {
						label: "Roommate connect",
						value: "₦3,000"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-12 font-display text-2xl",
				children: "What Fanecto does not claim"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2 text-sm text-muted-foreground",
				children: [
					"Legal title or government ownership verification",
					"That an uploaded document proves a landlord owns the building",
					"That an inspection guarantees the property or the people",
					"Agent subscription products — they are not in this product"
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "surface px-4 py-3",
					children: item
				}, item))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/properties",
					children: "Browse homes"
				})
			})
		]
	}) });
}
function Fact({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "surface p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 font-display text-2xl",
			children: value
		})]
	});
}
//#endregion
export { AboutPage as component };
