import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, M as setAccessToken, d as fetchMe, i as ROLE_HOME, x as isApiError } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { w as Logo, y as Route$39 } from "./router-CbD0nihp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/callback-DGUw1ncv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Landing page for the backend's Google OAuth callback.
*
* The backend owns the OAuth exchange (PKCE, `GOOGLE_CLIENT_ID/SECRET`); this
* page only consumes the session it hands back. It never talks to Google
* directly, never sees the client secret, and never fabricates a session —
* if no valid token arrives it says so and offers normal sign-in.
*/
function AuthCallbackPage() {
	const { token, error } = Route$39.useSearch();
	const navigate = useNavigate({ from: "/auth/callback" });
	const [status, setStatus] = (0, import_react.useState)(token ? "working" : "failed");
	const [message, setMessage] = (0, import_react.useState)(error ? describeOAuthError(error) : token ? "Completing sign-in…" : "No sign-in token was returned by the server.");
	const started = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (started.current) return;
		started.current = true;
		if (!token) return;
		(async () => {
			try {
				setAccessToken(token);
				const user = await fetchMe();
				useFanecto.getState().setSessionUser(user);
				await navigate({ to: ROLE_HOME[user.role] });
			} catch (err) {
				setAccessToken(null);
				useFanecto.getState().signOut();
				setStatus("failed");
				setMessage(isApiError(err) && (err.kind === "unauthorized" || err.kind === "forbidden") ? "That sign-in session was rejected. Please try again." : "We couldn’t verify the sign-in. Please sign in with your password instead.");
			}
		})();
	}, [token, navigate]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-8 font-display text-3xl tracking-tight",
				children: status === "working" ? "Signing you in…" : "Sign-in didn’t complete"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				role: "status",
				children: message
			}),
			status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-col gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: "font-medium text-primary",
					children: "Back to sign in"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/register",
					className: "font-medium text-primary",
					children: "Create an account instead"
				})]
			}) : null
		]
	});
}
function describeOAuthError(error) {
	switch (error) {
		case "missing_configuration":
		case "not_configured": return "Google sign-in isn’t configured on this server yet. Sign in with email and password instead.";
		case "access_denied": return "Google sign-in was cancelled. You can sign in with your password instead.";
		case "state_mismatch": return "That sign-in link expired for safety. Please try again.";
		default: return "Google sign-in failed. Please sign in with your password instead.";
	}
}
//#endregion
export { AuthCallbackPage as component };
