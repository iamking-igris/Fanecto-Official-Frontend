import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as PublicShell } from "./router-CbD0nihp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/terms-C7f2VZ2D.js
var import_jsx_runtime = require_jsx_runtime();
function TermsPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mx-auto max-w-3xl px-4 py-12 sm:py-16 prose-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-primary",
				children: "Legal"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl font-medium tracking-tight",
				children: "Terms of use"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted-foreground",
				children: "Last updated: September 2026. This is product copy for the Fanecto frontend and has not been legally reviewed."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 space-y-8 text-sm leading-relaxed text-foreground/90",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "1. Introduction",
						children: "Fanecto is a housing marketplace that helps people discover homes, request physical inspections, connect with roommates and complete certain payments. By using Fanecto you agree to these terms."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "2. Accounts",
						children: "You must provide accurate information and keep your login secure. Account types include student, apartment seeker, landlord, agent and inspector. Admin accounts are provisioned internally and are not available via public registration."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "3. Listings",
						children: "Landlords and verified agents are responsible for the accuracy of property information, photos and availability. Fanecto may review, reject, suspend or remove listings that violate these terms or appear fraudulent."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "4. Verification and trust signals",
						children: "Identity checks, business document review and Fanecto Verified status are trust signals. They do not constitute legal verification of property ownership or title. Users must perform their own legal due diligence."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
						title: "5. Inspections",
						children: ["Inspections are physical visits that produce condition reports. They are not legal due diligence, ownership guarantees or safety certifications. ", "Communication with an inspector unlocks after successful payment of the inspection fee."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "6. Payments",
						children: "When rent is paid through Fanecto, a 5% platform fee applies and is shown before payment. Roommate connection costs ₦3,000 for the person connecting. Inspection fees are shown per job and split 80% inspector / 20% Fanecto. Fanecto does not operate a stored-value wallet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "7. Roommates",
						children: "Roommate listings are free to post. Connecting costs ₦3,000. There are no roommate reviews. Use the feature for housing compatibility only."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "8. Messaging",
						children: "Keep rental conversations on Fanecto. Attempts to move rent payments off-platform to avoid the platform fee may result in warnings or restricted threads."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "9. Prohibited use",
						children: "Fraud, impersonation, unauthorized listings, harassment, and misuse of verification materials are prohibited and may lead to suspension."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "10. Limitation of liability",
						children: "Fanecto provides a marketplace and related tools. We do not guarantee outcomes of housing decisions, legal title, or the conduct of other users."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "11. Contact",
						children: "For questions about these terms, use the Contact page or signed-in Help & Support."
					})
				]
			})
		]
	}) });
}
function Section({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "font-semibold text-foreground",
		children: title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 text-muted-foreground",
		children
	})] });
}
//#endregion
export { TermsPage as component };
