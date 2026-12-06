import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser, c as ROLE_LABEL } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { i as identityStatus } from "./inspector-onboarding-CRnf1vgs.mjs";
import { i as SettingsLink } from "./settings-ui-CGtHuC8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.index-Bn79eX0H.js
var import_jsx_runtime = require_jsx_runtime();
function SettingsHome() {
	const user = useCurrentFanectoUser();
	if (!user) return null;
	const isStudent = user.role === "student" || user.role === "seeker";
	const profileTo = isStudent ? "/profile" : user.role === "landlord" ? "/landlord/profile" : user.role === "agent" ? "/agent/profile" : user.role === "inspector" ? "/inspector/profile" : "/profile";
	const identity = user.role === "inspector" ? identityStatus(user).replace(/_/g, " ") : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: ROLE_LABEL[user.role],
				title: "Settings",
				description: "Each area has its own page. Open one, change it, then come back here."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-4 rounded-2xl border border-border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: user.avatar,
						alt: "",
						className: "size-14 shrink-0 rounded-full object-cover ring-1 ring-border"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate font-display text-lg font-medium tracking-tight",
								children: user.displayName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm text-muted-foreground",
								children: user.email
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-xs capitalize text-muted-foreground",
								children: ROLE_LABEL[user.role]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						className: "shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: profileTo,
							children: "Profile"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "overflow-hidden rounded-2xl border border-border bg-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
						to: "/settings/account",
						title: "Account",
						hint: "Email, phone and location"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
						to: "/settings/notifications",
						title: "Notifications",
						hint: "Email and in-app alerts"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
						to: "/settings/security",
						title: "Security",
						hint: "Password, sign out and account actions"
					}),
					user.role === "inspector" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
							to: "/settings/verification",
							title: "Identity verification",
							hint: identity ? `Status: ${identity}` : "Submit documents for review"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
							to: "/inspector/profile",
							title: "Professional profile",
							hint: "Bio, photo and public fee range"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
							to: "/inspector/availability",
							title: "Availability",
							hint: "Working hours and service areas"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
							to: "/inspector/payouts",
							title: "Payout account",
							hint: "Bank details for eligible earnings"
						})
					] }) : null,
					isStudent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
						to: "/support",
						title: "Help & support",
						hint: "Articles and support requests"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
						to: "/help",
						title: "Help",
						hint: "How Fanecto works"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsLink, {
						to: "/settings/legal",
						title: "Legal & privacy",
						hint: "Terms and privacy"
					})
				]
			})
		]
	});
}
//#endregion
export { SettingsHome as component };
