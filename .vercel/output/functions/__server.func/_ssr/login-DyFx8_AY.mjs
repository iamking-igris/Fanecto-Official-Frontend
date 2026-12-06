import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { C as login, F as useFanecto, N as startGoogle, i as ROLE_HOME, x as isApiError } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { w as Logo } from "./router-Cm_ruYGr.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as endpointStatus } from "./contracts-TXv1QkUj.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-DyFx8_AY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Sign-in page — wired to FastAPI (`POST /api/v1/auth/login`, agreed).
*
* The backend is the authority: on success it returns the JWT + user profile,
* which the session bootstrap keeps in tab-scoped storage. Failures render
* safe, user-facing copy — never raw server detail.
*/
var authReady = endpointStatus("auth.login") === "agreed" && endpointStatus("auth.session") === "agreed";
function LoginPage() {
	const navigate = useNavigate({ from: "/login" });
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [googleState, setGoogleState] = (0, import_react.useState)("idle");
	const [googleNotice, setGoogleNotice] = (0, import_react.useState)(null);
	const [formError, setFormError] = (0, import_react.useState)(null);
	async function onSubmit(e) {
		e.preventDefault();
		if (!authReady || submitting) return;
		setFormError(null);
		setSubmitting(true);
		try {
			const user = await login({
				email,
				password
			});
			useFanecto.getState().setSessionUser(user);
			toast.success(user.displayName ? `Welcome back, ${user.displayName.split(" ")[0]}` : "Welcome back");
			await navigate({ to: ROLE_HOME[user.role] });
		} catch (err) {
			if (isApiError(err)) {
				if (err.kind === "unauthorized") setFormError("Invalid email or password.");
				else if (err.kind === "forbidden") setFormError("This account is suspended. Contact support to restore access.");
				else if (err.kind === "not_configured") setFormError("Sign-in isn’t connected to the backend yet.");
				else setFormError(err.message);
			} else setFormError("Something went wrong. Please try again.");
		} finally {
			setSubmitting(false);
		}
	}
	async function onGoogle() {
		if (googleState !== "idle") return;
		setGoogleNotice(null);
		setGoogleState("checking");
		try {
			const res = await startGoogle();
			if (res.configured && res.authorization_url) {
				setGoogleState("redirecting");
				window.location.assign(res.authorization_url);
				return;
			}
			setGoogleState("idle");
			setGoogleNotice(res.message ?? "Google sign-in isn’t configured on this server yet. Sign in with email and password instead.");
		} catch (err) {
			setGoogleState("idle");
			setGoogleNotice(isApiError(err) && err.kind === "not_configured" ? "Sign-in isn’t connected to the backend yet." : "Couldn’t reach the server to start Google sign-in. Try again.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-dvh bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid min-h-dvh max-w-5xl lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative hidden overflow-hidden lg:block",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "https://images.unsplash.com/photo-160058515434-0ef3d11aceac?auto=format&fit=crop&w=1400&q=80",
						alt: "",
						className: "h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-charcoal/45" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute bottom-10 left-10 right-10 text-card",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-3xl",
							children: "Homes first. Trust close behind."
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col justify-center px-6 py-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-8 font-display text-3xl",
						children: "Sign in"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Use the email and password from your Fanecto account."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-6 space-y-4",
						onSubmit,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "email",
								children: "Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "email",
								type: "email",
								value: email,
								onChange: (e) => setEmail(e.target.value),
								className: "mt-1.5",
								required: true,
								autoComplete: "email",
								disabled: !authReady || submitting
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "pw",
								children: "Password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "pw",
								type: "password",
								value: password,
								onChange: (e) => setPassword(e.target.value),
								className: "mt-1.5",
								autoComplete: "current-password",
								required: true,
								disabled: !authReady || submitting
							})] }),
							formError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900",
								role: "alert",
								children: formError
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								className: "w-full",
								disabled: !authReady || submitting,
								children: submitting ? "Signing in…" : "Sign in"
							}),
							authReady ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-sm text-muted-foreground",
								role: "status",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-foreground",
										children: "Sign-in pending backend connection."
									}),
									" ",
									"Authentication is not wired to the backend yet, so this form is disabled until the sign-in contract is agreed and implemented."
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							className: "w-full",
							onClick: onGoogle,
							disabled: googleState === "checking" || googleState === "redirecting",
							children: googleState === "redirecting" ? "Redirecting to Google…" : googleState === "checking" ? "Checking…" : "Continue with Google"
						}), googleNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 rounded-lg border border-dashed border-border bg-card/60 px-4 py-3 text-xs text-muted-foreground",
							role: "status",
							children: googleNotice
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-6 text-center text-sm text-muted-foreground",
						children: [
							"New here?",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register",
								className: "font-medium text-primary",
								children: "Create an account"
							}),
							" · ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register",
								search: { role: "inspector" },
								className: "font-medium text-primary",
								children: "Become an inspector"
							})
						]
					})
				]
			})]
		})
	});
}
//#endregion
export { LoginPage as component };
