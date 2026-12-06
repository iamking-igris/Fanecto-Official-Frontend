import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { C as Logo, b as Route$62 } from "./router-CmIbgIsQ.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as endpointStatus } from "./contracts-D29mIISt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/register-BMV0P5bv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var roles = [
	{
		value: "student",
		label: "Student",
		hint: "Find housing near campus, inspect, pay rent, find roommates"
	},
	{
		value: "seeker",
		label: "Apartment seeker",
		hint: "Find homes outside student housing"
	},
	{
		value: "landlord",
		label: "Landlord",
		hint: "List units, manage availability, receive settlements"
	},
	{
		value: "agent",
		label: "Agent",
		hint: "List authorised properties, manage leads & agreements"
	},
	{
		value: "inspector",
		label: "Inspector",
		hint: "Accept inspection jobs and submit reports"
	}
];
/**
* Registration page.
*
* Phase 3 removed demo authentication: no account is ever created in the
* browser, no password is stored locally and no session is fabricated. Until
* the backend registration contract is agreed (docs/api-contracts/auth.md) the
* form renders but cannot be submitted.
*/
var registrationReady = endpointStatus("auth.register") === "agreed";
function RegisterPage() {
	const search = Route$62.useSearch();
	const [role, setRole] = (0, import_react.useState)(search.role ?? "student");
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [lastName, setLastName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-8 font-display text-3xl tracking-tight",
				children: "Create an account"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "Join Fanecto as a student, landlord, agent or inspector."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-6 space-y-4",
				onSubmit: (e) => {
					e.preventDefault();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "I am a…" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 space-y-2",
						children: roles.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: `flex gap-3 rounded-xl border px-3 py-2.5 text-sm ${role === r.value ? "border-primary bg-primary/5" : "border-border"} ${registrationReady ? "cursor-pointer" : "opacity-90"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "radio",
								name: "role",
								className: "mt-1",
								checked: role === r.value,
								onChange: () => setRole(r.value),
								disabled: !registrationReady
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: r.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs text-muted-foreground",
								children: r.hint
							})] })]
						}, r.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "fn",
							children: "First name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "fn",
							className: "mt-1.5",
							value: firstName,
							onChange: (e) => setFirstName(e.target.value),
							required: true,
							disabled: !registrationReady
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ln",
							children: "Last name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "ln",
							className: "mt-1.5",
							value: lastName,
							onChange: (e) => setLastName(e.target.value),
							required: true,
							disabled: !registrationReady
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "email",
						children: "Email"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "email",
						type: "email",
						className: "mt-1.5",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						required: true,
						autoComplete: "email",
						disabled: !registrationReady
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "phone",
						children: "Phone"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "phone",
						className: "mt-1.5",
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						required: true,
						disabled: !registrationReady
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "pw",
							children: "Password"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative mt-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "pw",
								type: showPw ? "text" : "password",
								value: password,
								onChange: (e) => setPassword(e.target.value),
								required: true,
								minLength: 6,
								autoComplete: "new-password",
								disabled: !registrationReady
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground",
								onClick: () => setShowPw((v) => !v),
								children: showPw ? "Hide" : "Show"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "At least 6 characters."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						className: "w-full",
						disabled: !registrationReady,
						children: "Create account"
					}),
					registrationReady ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground",
						role: "status",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: "Registration pending backend connection."
							}),
							" ",
							"Accounts are created by the backend, so this form stays disabled until the registration contract is agreed and implemented."
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-6 text-center text-sm text-muted-foreground",
				children: [
					"Already have an account?",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "font-medium text-primary",
						children: "Sign in"
					})
				]
			}),
			null
		]
	});
}
//#endregion
export { RegisterPage as component };
