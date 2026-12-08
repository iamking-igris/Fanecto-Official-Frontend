import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { n as PublicShell } from "./router-CCUoQubx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/privacy-Di_VCshA.js
var import_jsx_runtime = require_jsx_runtime();
function PrivacyPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mx-auto max-w-3xl px-4 py-12 sm:py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-primary",
				children: "Legal"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl font-medium tracking-tight",
				children: "Privacy policy"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted-foreground",
				children: "Last updated: September 2026. Product-facing privacy summary for the Fanecto frontend; not a certified compliance statement."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 space-y-8 text-sm leading-relaxed",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Information we collect",
						children: "Account details (name, email, phone, role), listing and property information, verification documents (reviewed privately), transaction records, messages on the platform, and support requests."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "How we use information",
						children: "To operate the marketplace, process verification and inspections, facilitate payments, prevent fraud, improve the product, and respond to support requests."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Verification documents",
						children: "Government ID and related evidence are used for review only. They are not shown on public profiles and are not exposed to other users."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Sharing",
						children: "We share information with payment processors as needed to complete transactions, with inspectors for booked visits, and when required by law. We do not sell personal information."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Security and retention",
						children: "We apply reasonable safeguards appropriate to a housing marketplace. Retention follows operational and legal needs; you may request account deletion through Settings."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Your choices",
						children: "Update profile information, manage notification preferences, and request account deletion. Some records may be retained where required for disputes or compliance."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
						title: "Contact",
						children: "Privacy questions can be sent via the Contact page or Help & Support when signed in."
					})
				]
			})
		]
	}) });
}
function Section({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "font-semibold",
		children: title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-2 text-muted-foreground",
		children
	})] });
}
//#endregion
export { PrivacyPage as component };
