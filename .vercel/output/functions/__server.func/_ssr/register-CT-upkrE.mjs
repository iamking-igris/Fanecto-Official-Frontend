import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, O as register, i as ROLE_HOME, x as isApiError } from "./store-CG2WkcED.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { w as Logo, x as Route$63 } from "./router-CCUoQubx.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as endpointStatus } from "./contracts-TXv1QkUj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/register-CT-upkrE.js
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
* Registration page — wired to FastAPI (`POST /api/v1/auth/register`, agreed).
*
* Accounts are created by the backend; the browser never stores the password
* and never fabricates a session. `admin` is not an offered role — the server
* rejects it independently (422), so a self-granted privileged role is
* impossible from this form.
*/
var registrationReady = endpointStatus("auth.register") === "agreed";
function RegisterPage() {
	const search = Route$63.useSearch();
	const navigate = useNavigate({ from: "/register" });
	const [role, setRole] = (0, import_react.useState)(search.role ?? "student");
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [lastName, setLastName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPw, setShowPw] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)(null);
	async function onSubmit(e) {
		e.preventDefault();
		if (!registrationReady || submitting) return;
		setFormError(null);
		setSubmitting(true);
		try {
			const user = await register({
				email,
				password,
				firstName,
				lastName,
				phone: phone || void 0,
				role
			});
			useFanecto.getState().setSessionUser(user);
			toast.success("Account created — welcome to Fanecto");
			await navigate({ to: ROLE_HOME[user.role] });
		} catch (err) {
			if (isApiError(err)) {
				if (err.kind === "conflict") setFormError("An account with this email already exists.");
				else if (err.kind === "validation") setFormError(err.fieldErrors[0]?.message ?? "Please check the highlighted fields and try again.");
				else if (err.kind === "not_configured") setFormError("Registration isn’t connected to the backend yet.");
				else setFormError(err.message);
			} else setFormError("Something went wrong. Please try again.");
		} finally {
			setSubmitting(false);
		}
	}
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
				onSubmit,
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
								disabled: !registrationReady || submitting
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
							disabled: !registrationReady || submitting
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ln",
							children: "Last name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "ln",
							className: "mt-1.5",
							value: lastName,
							onChange: (e) => setLastName(e.target.value),
							required: true,
							disabled: !registrationReady || submitting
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
						disabled: !registrationReady || submitting
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "phone",
						children: "Phone"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "phone",
						type: "tel",
						className: "mt-1.5",
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						required: true,
						autoComplete: "tel",
						disabled: !registrationReady || submitting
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
								disabled: !registrationReady || submitting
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
					formError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900",
						role: "alert",
						children: formError
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						className: "w-full",
						disabled: !registrationReady || submitting,
						children: submitting ? "Creating account…" : "Create account"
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
