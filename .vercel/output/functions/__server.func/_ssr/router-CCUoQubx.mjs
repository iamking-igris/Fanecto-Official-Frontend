import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, d as fetchMe, g as hasAccessToken, i as ROLE_HOME, w as onUnauthorized } from "./store-CG2WkcED.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { C as Menu, a as TriangleAlert, t as X } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { a as string, i as object, n as literal, o as union, r as number, t as _enum } from "../_libs/zod.mjs";
import { a as DialogOverlay, c as DialogTrigger, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as TooltipPortal, r as TooltipProvider$1, t as TooltipContent$1 } from "../_libs/radix-ui__react-tooltip.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/logo-qKdwEJK7.js
var import_jsx_runtime = require_jsx_runtime();
function Logo({ className, wordmark = true, to = "/", invert = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: cn("inline-flex items-center gap-2.5", className),
		"aria-label": "Fanecto home",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: "/brand/icon.jpg",
			alt: "",
			className: "size-8 rounded-[9px] object-cover sm:size-9"
		}), wordmark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("text-[15px] font-extrabold tracking-[0.14em] sm:text-base", invert ? "text-card" : "text-charcoal"),
			children: "FANECTO"
		}) : null]
	});
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-CCUoQubx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";
function errorMessage(error) {
	if (error instanceof Error && error.message) return error.message;
	if (typeof error === "string" && error) return error;
	return FALLBACK_MESSAGE;
}
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-red-500",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-lg font-semibold",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-zinc-500 dark:text-zinc-400",
				children: errorMessage(error)
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
/**
* Development-only "backend not connected" notice (D5).
*
* Shown only in development builds, and only while the app genuinely has no
* working backend behind it:
*  - `VITE_API_BASE_URL` is unset, or
*  - the configured backend does not answer its health probe.
*
* It exists so an unconnected frontend can never be mistaken for an integrated
* one. Once the backend answers, the banner disappears on its own — it is not a
* toggle and it is never faked the other way either.
*/
function BackendStatusNotice() {
	const [reachable, setReachable] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {}, []);
	return null;
}
var CONNECTOR_TOKEN_READY_EVENT = "grok:connector-token-ready";
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
var ConnectorTokenReadySchema = EnvelopeSchema.extend({ type: literal("connector-token-ready") });
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Origin of the Grok embedder framing this page, or null when the page runs
* top-level (download/export, local `npm run dev`, deployed sites) or under a
* non-Grok parent. Client-only; null during SSR.
*/
function resolveCurrentEmbedderOrigin() {
	if (typeof window === "undefined") return null;
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	return resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	const parentOrigin = resolveCurrentEmbedderOrigin();
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onHello = (data) => {
		if (!HelloSchema.safeParse(data).success) return;
		announce();
	};
	const onNavigate = (data) => {
		const parsed = NavigateSchema.safeParse(data);
		if (!parsed.success) return;
		navigate(parsed.data.path);
		queueMicrotask(reportLocation);
	};
	const onHistory = (data) => {
		const parsed = HistorySchema.safeParse(data);
		if (!parsed.success) return;
		if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
		window.history.go(parsed.data.delta);
	};
	const onConnectorTokenReady = (data) => {
		if (!ConnectorTokenReadySchema.safeParse(data).success) return;
		window.dispatchEvent(new Event(CONNECTOR_TOKEN_READY_EVENT));
	};
	const hostMessageHandlers = /* @__PURE__ */ new Map([
		["hello", onHello],
		["navigate", onNavigate],
		["history", onHistory],
		["connector-token-ready", onConnectorTokenReady]
	]);
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		hostMessageHandlers.get(envelope.data.type)?.(event.data);
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var TooltipProvider = TooltipProvider$1;
var TooltipContent = import_react.forwardRef(({ className, sideOffset = 6, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipPortal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent$1, {
	ref,
	sideOffset,
	className: cn("z-50 overflow-hidden rounded-md bg-charcoal px-3 py-1.5 text-xs text-card", className),
	...props
}) }));
TooltipContent.displayName = TooltipContent$1.displayName;
var styles_default = "/assets/styles-BUK-bMd-.css";
var APP_NAME = "Fanecto";
var Route$79 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover"
			},
			{ title: APP_NAME },
			{
				name: "description",
				content: "Fanecto is a Nigerian housing marketplace with identity checks, physical inspections, roommate connections and clear payments."
			},
			{
				name: "theme-color",
				content: "#A1112B"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600;6..72,700&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap"
			}
		]
	}),
	component: Root
});
function Root() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BackendStatusNotice, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionBootstrap, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TooltipProvider, {
				delayDuration: 200,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
					richColors: true,
					position: "top-center"
				})]
			}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	});
}
/**
* Client-side session bootstrap, in order:
*
* 1. Rehydrate the Zustand store (existing behaviour — restores UI state).
* 2. Restore the SESSION FROM THE BACKEND: a tab-scoped JWT (if any) is
*    revalidated with `GET /auth/me`; the server's answer replaces whatever
*    the store had persisted. A persisted `sessionUserId` with NO token is
*    explicitly treated as signed out — localStorage is never proof of auth.
* 3. Subscribe to 401s: any rejected token drops local session state and
*    routes to sign-in once, with a friendly message.
*
* Runs after mount, so server-rendered HTML never claims a session.
*/
function SessionBootstrap() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function restore() {
			try {
				await useFanecto.persist.rehydrate();
			} catch {}
			if (cancelled) return;
			if (!hasAccessToken()) {
				useFanecto.getState().signOut();
				return;
			}
			try {
				const user = await fetchMe();
				if (!cancelled) useFanecto.getState().setSessionUser(user);
			} catch (err) {
				const status = err?.status;
				if (!cancelled && status === 401) useFanecto.getState().signOut();
			}
		}
		restore();
		const unsubscribe = onUnauthorized(() => {
			const hadSession = useFanecto.getState().sessionUserId !== null;
			useFanecto.getState().signOut();
			if (hadSession) {
				toast.error("Your session has expired. Please sign in again.");
				router.navigate({ to: "/login" });
			}
		});
		return () => {
			cancelled = true;
			unsubscribe();
		};
	}, [router]);
	return null;
}
var $$splitComponentImporter$78 = () => import("./routes-9xeTJDzB.mjs");
var Route$78 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$78, "component") });
var $$splitComponentImporter$77 = () => import("./about-DmHflsh_.mjs");
var Route$77 = createFileRoute("/about")({ component: lazyRouteComponent($$splitComponentImporter$77, "component") });
var $$splitComponentImporter$76 = () => import("./contact-C5ndf6UM.mjs");
var Route$76 = createFileRoute("/contact")({ component: lazyRouteComponent($$splitComponentImporter$76, "component") });
var $$splitComponentImporter$75 = () => import("./dashboard-SEbUga61.mjs");
var Route$75 = createFileRoute("/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$75, "component") });
var $$splitComponentImporter$74 = () => import("./faq-BVtuVHH-.mjs");
var Route$74 = createFileRoute("/faq")({ component: lazyRouteComponent($$splitComponentImporter$74, "component") });
var $$splitComponentImporter$73 = () => import("./forgot-password-D1fagUNz.mjs");
var Route$73 = createFileRoute("/forgot-password")({ component: lazyRouteComponent($$splitComponentImporter$73, "component") });
var $$splitComponentImporter$72 = () => import("./help-DW1dRfEo.mjs");
var Route$72 = createFileRoute("/help")({ component: lazyRouteComponent($$splitComponentImporter$72, "component") });
var $$splitComponentImporter$71 = () => import("./how-it-works-BOvQbeYu.mjs");
var Route$71 = createFileRoute("/how-it-works")({ component: lazyRouteComponent($$splitComponentImporter$71, "component") });
var $$splitComponentImporter$70 = () => import("./inspections-B1dsoY5b.mjs");
var searchSchema$8 = object({
	id: string().optional(),
	view: _enum(["detail", "report"]).optional()
});
var Route$70 = createFileRoute("/inspections")({
	component: lazyRouteComponent($$splitComponentImporter$70, "component"),
	validateSearch: searchSchema$8
});
var $$splitComponentImporter$69 = () => import("./login-D-BbEvg7.mjs");
var Route$69 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$69, "component") });
/**
* Sign-in page — wired to FastAPI (`POST /api/v1/auth/login`, agreed).
*
* The backend is the authority: on success it returns the JWT + user profile,
* which the session bootstrap keeps in tab-scoped storage. Failures render
* safe, user-facing copy — never raw server detail.
*/
var $$splitComponentImporter$68 = () => import("./messages-B2RZikri.mjs");
var searchSchema$7 = object({ c: string().optional() });
var Route$68 = createFileRoute("/messages")({
	component: lazyRouteComponent($$splitComponentImporter$68, "component"),
	validateSearch: searchSchema$7
});
var $$splitComponentImporter$67 = () => import("./payments-CEWYYGkm.mjs");
var Route$67 = createFileRoute("/payments")({ component: lazyRouteComponent($$splitComponentImporter$67, "component") });
var $$splitComponentImporter$66 = () => import("./pricing-K0dpLe4T.mjs");
var Route$66 = createFileRoute("/pricing")({ component: lazyRouteComponent($$splitComponentImporter$66, "component") });
var $$splitComponentImporter$65 = () => import("./privacy-Di_VCshA.mjs");
var Route$65 = createFileRoute("/privacy")({ component: lazyRouteComponent($$splitComponentImporter$65, "component") });
var $$splitComponentImporter$64 = () => import("./profile-DDZyBGIn.mjs");
var Route$64 = createFileRoute("/profile")({ component: lazyRouteComponent($$splitComponentImporter$64, "component") });
var $$splitComponentImporter$63 = () => import("./register-CT-upkrE.mjs");
var searchSchema$6 = object({ role: _enum([
	"student",
	"seeker",
	"landlord",
	"agent",
	"inspector"
]).optional() });
var Route$63 = createFileRoute("/register")({
	component: lazyRouteComponent($$splitComponentImporter$63, "component"),
	validateSearch: searchSchema$6
});
/**
* Registration page — wired to FastAPI (`POST /api/v1/auth/register`, agreed).
*
* Accounts are created by the backend; the browser never stores the password
* and never fabricates a session. `admin` is not an offered role — the server
* rejects it independently (422), so a self-granted privileged role is
* impossible from this form.
*/
var $$splitComponentImporter$62 = () => import("./saved-CeYmChva.mjs");
var Route$62 = createFileRoute("/saved")({ component: lazyRouteComponent($$splitComponentImporter$62, "component") });
var $$splitComponentImporter$61 = () => import("./settings-C-Hw_m96.mjs");
var Route$61 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$61, "component") });
var $$splitComponentImporter$60 = () => import("./support-pKdgYz0k.mjs");
var Route$60 = createFileRoute("/support")({ component: lazyRouteComponent($$splitComponentImporter$60, "component") });
var $$splitComponentImporter$59 = () => import("./terms-N7NC_xYM.mjs");
var Route$59 = createFileRoute("/terms")({ component: lazyRouteComponent($$splitComponentImporter$59, "component") });
var $$splitComponentImporter$58 = () => import("./admin-NRTTh63a.mjs");
var Route$58 = createFileRoute("/admin/")({ component: lazyRouteComponent($$splitComponentImporter$58, "component") });
var $$splitComponentImporter$57 = () => import("./audit-logs-ScDloSEN.mjs");
var Route$57 = createFileRoute("/admin/audit-logs")({ component: lazyRouteComponent($$splitComponentImporter$57, "component") });
var $$splitComponentImporter$56 = () => import("./inspections-xaFXf7iG.mjs");
var Route$56 = createFileRoute("/admin/inspections")({ component: lazyRouteComponent($$splitComponentImporter$56, "component") });
var $$splitComponentImporter$55 = () => import("./payments-DzzcwGfH.mjs");
var Route$55 = createFileRoute("/admin/payments")({ component: lazyRouteComponent($$splitComponentImporter$55, "component") });
var $$splitComponentImporter$54 = () => import("./properties-BAab6wDM.mjs");
var Route$54 = createFileRoute("/admin/properties")({ component: lazyRouteComponent($$splitComponentImporter$54, "component") });
var $$splitComponentImporter$53 = () => import("./reports-COk5CO2V.mjs");
var Route$53 = createFileRoute("/admin/reports")({ component: lazyRouteComponent($$splitComponentImporter$53, "component") });
var $$splitComponentImporter$52 = () => import("./reviews-CD-athh0.mjs");
var Route$52 = createFileRoute("/admin/reviews")({ component: lazyRouteComponent($$splitComponentImporter$52, "component") });
var $$splitComponentImporter$51 = () => import("./settings-D70DUriF.mjs");
var Route$51 = createFileRoute("/admin/settings")({ component: lazyRouteComponent($$splitComponentImporter$51, "component") });
var $$splitComponentImporter$50 = () => import("./suspensions-DlVz1dau.mjs");
var Route$50 = createFileRoute("/admin/suspensions")({ component: lazyRouteComponent($$splitComponentImporter$50, "component") });
var $$splitComponentImporter$49 = () => import("./users-CoKJFtT3.mjs");
var Route$49 = createFileRoute("/admin/users")({ component: lazyRouteComponent($$splitComponentImporter$49, "component") });
var $$splitComponentImporter$48 = () => import("./verification-CLgAPbBa.mjs");
var Route$48 = createFileRoute("/admin/verification")({ component: lazyRouteComponent($$splitComponentImporter$48, "component") });
var $$splitComponentImporter$47 = () => import("./agent-BZW5R5km.mjs");
var Route$47 = createFileRoute("/agent/")({ component: lazyRouteComponent($$splitComponentImporter$47, "component") });
var $$splitComponentImporter$46 = () => import("./availability-DW_XnuPf.mjs");
var Route$46 = createFileRoute("/agent/availability")({ component: lazyRouteComponent($$splitComponentImporter$46, "component") });
var $$splitComponentImporter$45 = () => import("./inspections-gmho0bWn.mjs");
var Route$45 = createFileRoute("/agent/inspections")({ component: lazyRouteComponent($$splitComponentImporter$45, "component") });
var $$splitComponentImporter$44 = () => import("./leads-E-uEidPX.mjs");
var Route$44 = createFileRoute("/agent/leads")({ component: lazyRouteComponent($$splitComponentImporter$44, "component") });
var $$splitComponentImporter$43 = () => import("./messages-Cv36ACpI.mjs");
var searchSchema$5 = object({ c: string().optional() });
var Route$43 = createFileRoute("/agent/messages")({
	component: lazyRouteComponent($$splitComponentImporter$43, "component"),
	validateSearch: searchSchema$5
});
var $$splitComponentImporter$42 = () => import("./payments-C8z5vxqR.mjs");
var Route$42 = createFileRoute("/agent/payments")({ component: lazyRouteComponent($$splitComponentImporter$42, "component") });
var $$splitComponentImporter$41 = () => import("./profile-DleTtnZ-.mjs");
var Route$41 = createFileRoute("/agent/profile")({ component: lazyRouteComponent($$splitComponentImporter$41, "component") });
var $$splitComponentImporter$40 = () => import("./verification-BcmIHheD.mjs");
var Route$40 = createFileRoute("/agent/verification")({ component: lazyRouteComponent($$splitComponentImporter$40, "component") });
var $$splitComponentImporter$39 = () => import("./callback-V2iwb6UC.mjs");
var searchSchema$4 = object({
	/** Set by the backend's OAuth callback redirect once GOOGLE_* is configured. */
	token: string().optional(),
	/** Backend-reported failure (missing config, state mismatch, Google error). */
	error: string().optional(),
	code: string().optional(),
	state: string().optional()
});
var Route$39 = createFileRoute("/auth/callback")({
	component: lazyRouteComponent($$splitComponentImporter$39, "component"),
	validateSearch: searchSchema$4
});
/**
* Landing page for the backend's Google OAuth callback.
*
* The backend owns the OAuth exchange (PKCE, `GOOGLE_CLIENT_ID/SECRET`); this
* page only consumes the session it hands back. It never talks to Google
* directly, never sees the client secret, and never fabricates a session —
* if no valid token arrives it says so and offers normal sign-in.
*/
var $$splitComponentImporter$38 = () => import("./availability-kBi5r-L4.mjs");
var Route$38 = createFileRoute("/inspector/availability")({ component: lazyRouteComponent($$splitComponentImporter$38, "component") });
var $$splitComponentImporter$37 = () => import("./dashboard-IWTSKwYl.mjs");
var Route$37 = createFileRoute("/inspector/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$37, "component") });
var $$splitComponentImporter$36 = () => import("./earnings-BCHrwICm.mjs");
var Route$36 = createFileRoute("/inspector/earnings")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./messages-qHWqqPMX.mjs");
var searchSchema$3 = object({ c: string().optional() });
var Route$35 = createFileRoute("/inspector/messages")({
	component: lazyRouteComponent($$splitComponentImporter$35, "component"),
	validateSearch: searchSchema$3
});
var $$splitComponentImporter$34 = () => import("./payouts-DZ6zBPlD.mjs");
var Route$34 = createFileRoute("/inspector/payouts")({ component: lazyRouteComponent($$splitComponentImporter$34, "component") });
var $$splitComponentImporter$33 = () => import("./profile-CprY5Hc_.mjs");
var Route$33 = createFileRoute("/inspector/profile")({ component: lazyRouteComponent($$splitComponentImporter$33, "component") });
var $$splitComponentImporter$32 = () => import("./reports-FyzzSml_.mjs");
var Route$32 = createFileRoute("/inspector/reports")({ component: lazyRouteComponent($$splitComponentImporter$32, "component") });
var $$splitComponentImporter$31 = () => import("./landlord-DC4nzmg7.mjs");
var Route$31 = createFileRoute("/landlord/")({ component: lazyRouteComponent($$splitComponentImporter$31, "component") });
var $$splitComponentImporter$30 = () => import("./agents-BBmru_8C.mjs");
var Route$30 = createFileRoute("/landlord/agents")({ component: lazyRouteComponent($$splitComponentImporter$30, "component") });
var $$splitComponentImporter$29 = () => import("./inspections-D2t6g08F.mjs");
var Route$29 = createFileRoute("/landlord/inspections")({ component: lazyRouteComponent($$splitComponentImporter$29, "component") });
var $$splitComponentImporter$28 = () => import("./messages-DQcRAk2f.mjs");
var searchSchema$2 = object({ c: string().optional() });
var Route$28 = createFileRoute("/landlord/messages")({
	component: lazyRouteComponent($$splitComponentImporter$28, "component"),
	validateSearch: searchSchema$2
});
var $$splitComponentImporter$27 = () => import("./payments-BRetT7GS.mjs");
var Route$27 = createFileRoute("/landlord/payments")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var $$splitComponentImporter$26 = () => import("./profile-CiVWZP7K.mjs");
var Route$26 = createFileRoute("/landlord/profile")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./verification-CUL90_W1.mjs");
var Route$25 = createFileRoute("/landlord/verification")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("../_id-C2Zt1nBj.mjs");
var searchSchema$1 = object({ from: string().optional() });
var Route$24 = createFileRoute("/people/$id")({
	component: lazyRouteComponent($$splitComponentImporter$24, "component"),
	validateSearch: searchSchema$1
});
var $$splitComponentImporter$23 = () => import("./properties-63lowUgL.mjs");
var searchSchema = object({ q: string().optional() });
var Route$23 = createFileRoute("/properties/")({
	component: lazyRouteComponent($$splitComponentImporter$23, "component"),
	validateSearch: searchSchema
});
var $$splitComponentImporter$22 = () => import("../_id-DoM2vY5Q.mjs");
var propertySearchSchema = object({
	from: string().optional(),
	inspect: string().optional(),
	i: string().optional()
});
var Route$22 = createFileRoute("/properties/$id")({
	component: lazyRouteComponent($$splitComponentImporter$22, "component"),
	validateSearch: propertySearchSchema
});
var $$splitComponentImporter$21 = () => import("./roommates-HOEbOwf2.mjs");
var Route$21 = createFileRoute("/roommates/")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("../_id-BN4l_aDG.mjs");
var Route$20 = createFileRoute("/roommates/$id")({ component: lazyRouteComponent($$splitComponentImporter$20, "component") });
var $$splitComponentImporter$19 = () => import("./new-CPLrrzrx.mjs");
var Route$19 = createFileRoute("/roommates/new")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("./settings.index-e-CPDmSv.mjs");
var Route$18 = createFileRoute("/settings/")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./settings.account-DOinqCqv.mjs");
var Route$17 = createFileRoute("/settings/account")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./settings.legal-DXXPWr10.mjs");
var Route$16 = createFileRoute("/settings/legal")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./settings.notifications-BBJp-8s1.mjs");
var Route$15 = createFileRoute("/settings/notifications")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./settings.security-CFz9TcQ8.mjs");
var Route$14 = createFileRoute("/settings/security")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./settings.verification-DxrEan9a.mjs");
var Route$13 = createFileRoute("/settings/verification")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./agreements-Dv6Atfgd.mjs");
var Route$12 = createFileRoute("/admin/agreements/")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("../_id-CEKrfK6c.mjs");
var Route$11 = createFileRoute("/admin/agreements/$id")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./agreements-mAqYQjID.mjs");
var Route$10 = createFileRoute("/agent/agreements/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("../_id-BFWBk0cK.mjs");
var Route$9 = createFileRoute("/agent/agreements/$id")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./properties-CgJcySb-.mjs");
var Route$8 = createFileRoute("/agent/properties/")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./new-B6gdIiN_.mjs");
var Route$7 = createFileRoute("/agent/properties/new")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./inspections-E9fGs_Lb.mjs");
var Route$6 = createFileRoute("/inspector/inspections/")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("../_id-8OCAa73m.mjs");
var Route$5 = createFileRoute("/inspector/inspections/$id")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./agreements-BjIvF3ST.mjs");
var Route$4 = createFileRoute("/landlord/agreements/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("../_id-C_3xABgA.mjs");
var Route$3 = createFileRoute("/landlord/agreements/$id")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./properties-Ctq2LEsq.mjs");
var Route$2 = createFileRoute("/landlord/properties/")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("../_id-UaJDvwH1.mjs");
var Route$1 = createFileRoute("/landlord/properties/$id")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./new-hl5BeUt8.mjs");
var Route = createFileRoute("/landlord/properties/new")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$78.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$79
});
var AboutRoute = Route$77.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => Route$79
});
var ContactRoute = Route$76.update({
	id: "/contact",
	path: "/contact",
	getParentRoute: () => Route$79
});
var DashboardRoute = Route$75.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => Route$79
});
var FaqRoute = Route$74.update({
	id: "/faq",
	path: "/faq",
	getParentRoute: () => Route$79
});
var ForgotPasswordRoute = Route$73.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$79
});
var HelpRoute = Route$72.update({
	id: "/help",
	path: "/help",
	getParentRoute: () => Route$79
});
var HowItWorksRoute = Route$71.update({
	id: "/how-it-works",
	path: "/how-it-works",
	getParentRoute: () => Route$79
});
var InspectionsRoute = Route$70.update({
	id: "/inspections",
	path: "/inspections",
	getParentRoute: () => Route$79
});
var LoginRoute = Route$69.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$79
});
var MessagesRoute = Route$68.update({
	id: "/messages",
	path: "/messages",
	getParentRoute: () => Route$79
});
var PaymentsRoute = Route$67.update({
	id: "/payments",
	path: "/payments",
	getParentRoute: () => Route$79
});
var PricingRoute = Route$66.update({
	id: "/pricing",
	path: "/pricing",
	getParentRoute: () => Route$79
});
var PrivacyRoute = Route$65.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$79
});
var ProfileRoute = Route$64.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => Route$79
});
var RegisterRoute = Route$63.update({
	id: "/register",
	path: "/register",
	getParentRoute: () => Route$79
});
var SavedRoute = Route$62.update({
	id: "/saved",
	path: "/saved",
	getParentRoute: () => Route$79
});
var SettingsRoute = Route$61.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => Route$79
});
var SupportRoute = Route$60.update({
	id: "/support",
	path: "/support",
	getParentRoute: () => Route$79
});
var TermsRoute = Route$59.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$79
});
var AdminIndexRoute = Route$58.update({
	id: "/admin/",
	path: "/admin/",
	getParentRoute: () => Route$79
});
var AdminAuditLogsRoute = Route$57.update({
	id: "/admin/audit-logs",
	path: "/admin/audit-logs",
	getParentRoute: () => Route$79
});
var AdminInspectionsRoute = Route$56.update({
	id: "/admin/inspections",
	path: "/admin/inspections",
	getParentRoute: () => Route$79
});
var AdminPaymentsRoute = Route$55.update({
	id: "/admin/payments",
	path: "/admin/payments",
	getParentRoute: () => Route$79
});
var AdminPropertiesRoute = Route$54.update({
	id: "/admin/properties",
	path: "/admin/properties",
	getParentRoute: () => Route$79
});
var AdminReportsRoute = Route$53.update({
	id: "/admin/reports",
	path: "/admin/reports",
	getParentRoute: () => Route$79
});
var AdminReviewsRoute = Route$52.update({
	id: "/admin/reviews",
	path: "/admin/reviews",
	getParentRoute: () => Route$79
});
var AdminSettingsRoute = Route$51.update({
	id: "/admin/settings",
	path: "/admin/settings",
	getParentRoute: () => Route$79
});
var AdminSuspensionsRoute = Route$50.update({
	id: "/admin/suspensions",
	path: "/admin/suspensions",
	getParentRoute: () => Route$79
});
var AdminUsersRoute = Route$49.update({
	id: "/admin/users",
	path: "/admin/users",
	getParentRoute: () => Route$79
});
var AdminVerificationRoute = Route$48.update({
	id: "/admin/verification",
	path: "/admin/verification",
	getParentRoute: () => Route$79
});
var AgentIndexRoute = Route$47.update({
	id: "/agent/",
	path: "/agent/",
	getParentRoute: () => Route$79
});
var AgentAvailabilityRoute = Route$46.update({
	id: "/agent/availability",
	path: "/agent/availability",
	getParentRoute: () => Route$79
});
var AgentInspectionsRoute = Route$45.update({
	id: "/agent/inspections",
	path: "/agent/inspections",
	getParentRoute: () => Route$79
});
var AgentLeadsRoute = Route$44.update({
	id: "/agent/leads",
	path: "/agent/leads",
	getParentRoute: () => Route$79
});
var AgentMessagesRoute = Route$43.update({
	id: "/agent/messages",
	path: "/agent/messages",
	getParentRoute: () => Route$79
});
var AgentPaymentsRoute = Route$42.update({
	id: "/agent/payments",
	path: "/agent/payments",
	getParentRoute: () => Route$79
});
var AgentProfileRoute = Route$41.update({
	id: "/agent/profile",
	path: "/agent/profile",
	getParentRoute: () => Route$79
});
var AgentVerificationRoute = Route$40.update({
	id: "/agent/verification",
	path: "/agent/verification",
	getParentRoute: () => Route$79
});
var AuthCallbackRoute = Route$39.update({
	id: "/auth/callback",
	path: "/auth/callback",
	getParentRoute: () => Route$79
});
var InspectorAvailabilityRoute = Route$38.update({
	id: "/inspector/availability",
	path: "/inspector/availability",
	getParentRoute: () => Route$79
});
var InspectorDashboardRoute = Route$37.update({
	id: "/inspector/dashboard",
	path: "/inspector/dashboard",
	getParentRoute: () => Route$79
});
var InspectorEarningsRoute = Route$36.update({
	id: "/inspector/earnings",
	path: "/inspector/earnings",
	getParentRoute: () => Route$79
});
var InspectorMessagesRoute = Route$35.update({
	id: "/inspector/messages",
	path: "/inspector/messages",
	getParentRoute: () => Route$79
});
var InspectorPayoutsRoute = Route$34.update({
	id: "/inspector/payouts",
	path: "/inspector/payouts",
	getParentRoute: () => Route$79
});
var InspectorProfileRoute = Route$33.update({
	id: "/inspector/profile",
	path: "/inspector/profile",
	getParentRoute: () => Route$79
});
var InspectorReportsRoute = Route$32.update({
	id: "/inspector/reports",
	path: "/inspector/reports",
	getParentRoute: () => Route$79
});
var LandlordIndexRoute = Route$31.update({
	id: "/landlord/",
	path: "/landlord/",
	getParentRoute: () => Route$79
});
var LandlordAgentsRoute = Route$30.update({
	id: "/landlord/agents",
	path: "/landlord/agents",
	getParentRoute: () => Route$79
});
var LandlordInspectionsRoute = Route$29.update({
	id: "/landlord/inspections",
	path: "/landlord/inspections",
	getParentRoute: () => Route$79
});
var LandlordMessagesRoute = Route$28.update({
	id: "/landlord/messages",
	path: "/landlord/messages",
	getParentRoute: () => Route$79
});
var LandlordPaymentsRoute = Route$27.update({
	id: "/landlord/payments",
	path: "/landlord/payments",
	getParentRoute: () => Route$79
});
var LandlordProfileRoute = Route$26.update({
	id: "/landlord/profile",
	path: "/landlord/profile",
	getParentRoute: () => Route$79
});
var LandlordVerificationRoute = Route$25.update({
	id: "/landlord/verification",
	path: "/landlord/verification",
	getParentRoute: () => Route$79
});
var PeopleIdRoute = Route$24.update({
	id: "/people/$id",
	path: "/people/$id",
	getParentRoute: () => Route$79
});
var PropertiesIndexRoute = Route$23.update({
	id: "/properties/",
	path: "/properties/",
	getParentRoute: () => Route$79
});
var PropertiesIdRoute = Route$22.update({
	id: "/properties/$id",
	path: "/properties/$id",
	getParentRoute: () => Route$79
});
var RoommatesIndexRoute = Route$21.update({
	id: "/roommates/",
	path: "/roommates/",
	getParentRoute: () => Route$79
});
var RoommatesIdRoute = Route$20.update({
	id: "/roommates/$id",
	path: "/roommates/$id",
	getParentRoute: () => Route$79
});
var RoommatesNewRoute = Route$19.update({
	id: "/roommates/new",
	path: "/roommates/new",
	getParentRoute: () => Route$79
});
var SettingsIndexRoute = Route$18.update({
	id: "/",
	path: "/",
	getParentRoute: () => SettingsRoute
});
var SettingsAccountRoute = Route$17.update({
	id: "/account",
	path: "/account",
	getParentRoute: () => SettingsRoute
});
var SettingsLegalRoute = Route$16.update({
	id: "/legal",
	path: "/legal",
	getParentRoute: () => SettingsRoute
});
var SettingsNotificationsRoute = Route$15.update({
	id: "/notifications",
	path: "/notifications",
	getParentRoute: () => SettingsRoute
});
var SettingsSecurityRoute = Route$14.update({
	id: "/security",
	path: "/security",
	getParentRoute: () => SettingsRoute
});
var SettingsVerificationRoute = Route$13.update({
	id: "/verification",
	path: "/verification",
	getParentRoute: () => SettingsRoute
});
var AdminAgreementsIndexRoute = Route$12.update({
	id: "/admin/agreements/",
	path: "/admin/agreements/",
	getParentRoute: () => Route$79
});
var AdminAgreementsIdRoute = Route$11.update({
	id: "/admin/agreements/$id",
	path: "/admin/agreements/$id",
	getParentRoute: () => Route$79
});
var AgentAgreementsIndexRoute = Route$10.update({
	id: "/agent/agreements/",
	path: "/agent/agreements/",
	getParentRoute: () => Route$79
});
var AgentAgreementsIdRoute = Route$9.update({
	id: "/agent/agreements/$id",
	path: "/agent/agreements/$id",
	getParentRoute: () => Route$79
});
var AgentPropertiesIndexRoute = Route$8.update({
	id: "/agent/properties/",
	path: "/agent/properties/",
	getParentRoute: () => Route$79
});
var AgentPropertiesNewRoute = Route$7.update({
	id: "/agent/properties/new",
	path: "/agent/properties/new",
	getParentRoute: () => Route$79
});
var InspectorInspectionsIndexRoute = Route$6.update({
	id: "/inspector/inspections/",
	path: "/inspector/inspections/",
	getParentRoute: () => Route$79
});
var InspectorInspectionsIdRoute = Route$5.update({
	id: "/inspector/inspections/$id",
	path: "/inspector/inspections/$id",
	getParentRoute: () => Route$79
});
var LandlordAgreementsIndexRoute = Route$4.update({
	id: "/landlord/agreements/",
	path: "/landlord/agreements/",
	getParentRoute: () => Route$79
});
var LandlordAgreementsIdRoute = Route$3.update({
	id: "/landlord/agreements/$id",
	path: "/landlord/agreements/$id",
	getParentRoute: () => Route$79
});
var LandlordPropertiesIndexRoute = Route$2.update({
	id: "/landlord/properties/",
	path: "/landlord/properties/",
	getParentRoute: () => Route$79
});
var LandlordPropertiesIdRoute = Route$1.update({
	id: "/landlord/properties/$id",
	path: "/landlord/properties/$id",
	getParentRoute: () => Route$79
});
var LandlordPropertiesNewRoute = Route.update({
	id: "/landlord/properties/new",
	path: "/landlord/properties/new",
	getParentRoute: () => Route$79
});
var SettingsRouteChildren = {
	SettingsAccountRoute,
	SettingsLegalRoute,
	SettingsNotificationsRoute,
	SettingsSecurityRoute,
	SettingsVerificationRoute,
	SettingsIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AboutRoute,
	ContactRoute,
	DashboardRoute,
	FaqRoute,
	ForgotPasswordRoute,
	HelpRoute,
	HowItWorksRoute,
	InspectionsRoute,
	LoginRoute,
	MessagesRoute,
	PaymentsRoute,
	PricingRoute,
	PrivacyRoute,
	ProfileRoute,
	RegisterRoute,
	SavedRoute,
	SettingsRoute: SettingsRoute._addFileChildren(SettingsRouteChildren),
	SupportRoute,
	TermsRoute,
	AdminAuditLogsRoute,
	AdminInspectionsRoute,
	AdminPaymentsRoute,
	AdminPropertiesRoute,
	AdminReportsRoute,
	AdminReviewsRoute,
	AdminSettingsRoute,
	AdminSuspensionsRoute,
	AdminUsersRoute,
	AdminVerificationRoute,
	AgentAvailabilityRoute,
	AgentInspectionsRoute,
	AgentLeadsRoute,
	AgentMessagesRoute,
	AgentPaymentsRoute,
	AgentProfileRoute,
	AgentVerificationRoute,
	AuthCallbackRoute,
	InspectorAvailabilityRoute,
	InspectorDashboardRoute,
	InspectorEarningsRoute,
	InspectorMessagesRoute,
	InspectorPayoutsRoute,
	InspectorProfileRoute,
	InspectorReportsRoute,
	LandlordAgentsRoute,
	LandlordInspectionsRoute,
	LandlordMessagesRoute,
	LandlordPaymentsRoute,
	LandlordProfileRoute,
	LandlordVerificationRoute,
	PeopleIdRoute,
	PropertiesIdRoute,
	RoommatesIdRoute,
	RoommatesNewRoute,
	AdminIndexRoute,
	AgentIndexRoute,
	LandlordIndexRoute,
	PropertiesIndexRoute,
	RoommatesIndexRoute,
	AdminAgreementsIdRoute,
	AgentAgreementsIdRoute,
	AgentPropertiesNewRoute,
	InspectorInspectionsIdRoute,
	LandlordAgreementsIdRoute,
	LandlordPropertiesIdRoute,
	LandlordPropertiesNewRoute,
	AdminAgreementsIndexRoute,
	AgentAgreementsIndexRoute,
	AgentPropertiesIndexRoute,
	InspectorInspectionsIndexRoute,
	LandlordAgreementsIndexRoute,
	LandlordPropertiesIndexRoute
};
var routeTree = Route$79._addFileChildren(rootRouteChildren)._addFileTypes();
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetPortal = DialogPortal;
var SheetOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
	ref,
	className: cn("fixed inset-0 z-50 bg-charcoal/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var SheetContent = import_react.forwardRef(({ className, children, side = "right", ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
	ref,
	className: cn("fixed z-50 gap-4 bg-card p-6 shadow-[var(--shadow-lift)] transition ease-out data-[state=open]:animate-in data-[state=closed]:animate-out", side === "right" && "inset-y-0 right-0 h-full w-full max-w-md data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right", side === "left" && "inset-y-0 left-0 h-full w-full max-w-md data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left", side === "bottom" && "inset-x-0 bottom-0 max-h-[90vh] rounded-t-2xl data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
SheetContent.displayName = "SheetContent";
function SheetHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex flex-col space-y-2", className),
		...props
	});
}
var SheetTitle = DialogTitle;
var links = [
	{
		to: "/properties",
		label: "Homes"
	},
	{
		to: "/roommates",
		label: "Roommates"
	},
	{
		to: "/how-it-works",
		label: "How it works"
	},
	{
		to: "/pricing",
		label: "Pricing"
	},
	{
		to: "/about",
		label: "About"
	}
];
function PublicShell({ children }) {
	const user = useCurrentFanectoUser();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "hidden items-center gap-7 md:flex",
							children: links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: l.to,
								className: cn("relative text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground", pathname.startsWith(l.to) && "text-foreground"),
								children: [l.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("absolute -bottom-1 left-0 h-px bg-primary transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]", pathname.startsWith(l.to) ? "w-full" : "w-0") })]
							}, l.to))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								className: "hidden sm:inline-flex",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: ROLE_HOME[user.role],
									children: "Dashboard"
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "charcoal",
								className: "hidden sm:inline-flex",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login",
									children: "Sign in"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									className: "md:hidden",
									"aria-label": "Open menu",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" })
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
								side: "right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Fanecto" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 flex flex-col gap-4",
									children: [links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: l.to,
										className: "text-base",
										children: l.label
									}, l.to)), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: ROLE_HOME[user.role],
											children: "Dashboard"
										})
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										variant: "charcoal",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/login",
											children: "Sign in"
										})
									})]
								})]
							})] })]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "page-enter",
				children
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
function SiteFooter() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "mt-16 border-t border-border bg-card",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 max-w-sm text-sm text-muted-foreground",
						children: "A Nigerian housing marketplace with identity checks, physical inspections and clear payments. Fanecto does not verify legal title from uploaded documents."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
					children: "Product"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 space-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties",
							className: "transition-colors hover:text-primary",
							children: "Homes"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/roommates",
							className: "transition-colors hover:text-primary",
							children: "Roommates"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/how-it-works",
							className: "transition-colors hover:text-primary",
							children: "How it works"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/pricing",
							className: "transition-colors hover:text-primary",
							children: "Pricing"
						}) })
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
					children: "Company"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 space-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/about",
							className: "transition-colors hover:text-primary",
							children: "About"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/faq",
							className: "transition-colors hover:text-primary",
							children: "FAQ"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/contact",
							className: "transition-colors hover:text-primary",
							children: "Contact"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/help",
							className: "transition-colors hover:text-primary",
							children: "Help & support"
						}) })
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
					children: "Legal"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 space-y-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/terms",
							className: "transition-colors hover:text-primary",
							children: "Terms"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/privacy",
							className: "transition-colors hover:text-primary",
							children: "Privacy"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "transition-colors hover:text-primary",
							children: "Sign in"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register",
							className: "transition-colors hover:text-primary",
							children: "Create account"
						}) })
					]
				})] })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-border px-4 py-4 text-center text-xs text-muted-foreground",
			children: "© Fanecto · Fees: 5% rental · ₦3,000 roommate connection · Inspection 80/20 split"
		})]
	});
}
function NotFoundPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-24",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.16em] text-primary",
				children: "404"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl",
				children: "This page isn’t listed"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted-foreground",
				children: "The address doesn’t match a Fanecto route. Head back to homes — that’s the product."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/properties",
					children: "Browse homes"
				})
			})
		]
	}) });
}
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent,
		defaultNotFoundComponent: NotFoundPage,
		defaultPreload: "intent",
		scrollRestoration: true
	});
}
//#endregion
export { Route$70 as C, Route$68 as S, Route$28 as _, SheetHeader as a, Route$43 as b, Route$1 as c, Route$9 as d, Route$11 as f, Route$24 as g, Route$23 as h, SheetContent as i, Route$3 as l, Route$22 as m, PublicShell as n, SheetTitle as o, Route$20 as p, Sheet as r, SheetTrigger as s, router_exports as t, Route$5 as u, Route$35 as v, Logo as w, Route$63 as x, Route$39 as y };
