import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useRouterState, v as createFileRoute, y as createRootRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser, R as useFanecto, s as ROLE_HOME } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { C as Menu, a as TriangleAlert, t as X } from "../_libs/lucide-react.mjs";
import { a as string, i as object, n as literal, o as union, r as number, t as _enum } from "../_libs/zod.mjs";
import { a as DialogOverlay, c as DialogTrigger, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { n as TooltipPortal, r as TooltipProvider$1, t as TooltipContent$1 } from "../_libs/radix-ui__react-tooltip.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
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
//#region node_modules/.nitro/vite/services/ssr/assets/router-CmIbgIsQ.js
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
* backend behind it: either `VITE_API_BASE_URL` is unset, or no API contract
* has been agreed yet (see `src/api/contracts.ts` / `docs/api-contracts/`).
*
* It exists so an unconnected frontend can never be mistaken for an integrated
* one. It disappears on its own once a real backend is configured and its
* contracts are agreed — it is not a toggle and it is never faked the other
* way either.
*/
function BackendStatusNotice() {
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
var styles_default = "/assets/styles-l_Ymc-Nz.css";
var APP_NAME = "Fanecto";
var Route$78 = createRootRoute({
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoHydrate, {}),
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
function FanectoHydrate() {
	(0, import_react.useEffect)(() => {
		useFanecto.persist.rehydrate();
	}, []);
	return null;
}
var $$splitComponentImporter$77 = () => import("./routes-bWNOzfKy.mjs");
var Route$77 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$77, "component") });
var $$splitComponentImporter$76 = () => import("./about-CAPORSzm.mjs");
var Route$76 = createFileRoute("/about")({ component: lazyRouteComponent($$splitComponentImporter$76, "component") });
var $$splitComponentImporter$75 = () => import("./contact-fw8yB27i.mjs");
var Route$75 = createFileRoute("/contact")({ component: lazyRouteComponent($$splitComponentImporter$75, "component") });
var $$splitComponentImporter$74 = () => import("./dashboard-Bjjc2zO3.mjs");
var Route$74 = createFileRoute("/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$74, "component") });
var $$splitComponentImporter$73 = () => import("./faq-DwHlHwZA.mjs");
var Route$73 = createFileRoute("/faq")({ component: lazyRouteComponent($$splitComponentImporter$73, "component") });
var $$splitComponentImporter$72 = () => import("./forgot-password-BvkdViix.mjs");
var Route$72 = createFileRoute("/forgot-password")({ component: lazyRouteComponent($$splitComponentImporter$72, "component") });
var $$splitComponentImporter$71 = () => import("./help-BMFoI9ww.mjs");
var Route$71 = createFileRoute("/help")({ component: lazyRouteComponent($$splitComponentImporter$71, "component") });
var $$splitComponentImporter$70 = () => import("./how-it-works-2yLDNxSS.mjs");
var Route$70 = createFileRoute("/how-it-works")({ component: lazyRouteComponent($$splitComponentImporter$70, "component") });
var $$splitComponentImporter$69 = () => import("./inspections-B4zWjM67.mjs");
var searchSchema$7 = object({
	id: string().optional(),
	view: _enum(["detail", "report"]).optional()
});
var Route$69 = createFileRoute("/inspections")({
	component: lazyRouteComponent($$splitComponentImporter$69, "component"),
	validateSearch: searchSchema$7
});
var $$splitComponentImporter$68 = () => import("./login-DqvHSsPS.mjs");
var Route$68 = createFileRoute("/login")({ component: lazyRouteComponent($$splitComponentImporter$68, "component") });
/**
* Sign-in page.
*
* Phase 3 removed demo authentication: there are no seeded personas, no local
* password fingerprints and no client-side account lookup. Until the backend
* authentication contract is agreed (docs/api-contracts/auth.md) the form is
* shown but disabled, with an explicit pending message — the page never fakes
* a successful sign-in.
*/
var $$splitComponentImporter$67 = () => import("./messages-9QexqdOx.mjs");
var searchSchema$6 = object({ c: string().optional() });
var Route$67 = createFileRoute("/messages")({
	component: lazyRouteComponent($$splitComponentImporter$67, "component"),
	validateSearch: searchSchema$6
});
var $$splitComponentImporter$66 = () => import("./payments-C17hOQ9y.mjs");
var Route$66 = createFileRoute("/payments")({ component: lazyRouteComponent($$splitComponentImporter$66, "component") });
var $$splitComponentImporter$65 = () => import("./pricing-CTjoaiLK.mjs");
var Route$65 = createFileRoute("/pricing")({ component: lazyRouteComponent($$splitComponentImporter$65, "component") });
var $$splitComponentImporter$64 = () => import("./privacy-BXuuKk4z.mjs");
var Route$64 = createFileRoute("/privacy")({ component: lazyRouteComponent($$splitComponentImporter$64, "component") });
var $$splitComponentImporter$63 = () => import("./profile-D5ad9UTs.mjs");
var Route$63 = createFileRoute("/profile")({ component: lazyRouteComponent($$splitComponentImporter$63, "component") });
var $$splitComponentImporter$62 = () => import("./register-BMV0P5bv.mjs");
var searchSchema$5 = object({ role: _enum([
	"student",
	"seeker",
	"landlord",
	"agent",
	"inspector"
]).optional() });
var Route$62 = createFileRoute("/register")({
	component: lazyRouteComponent($$splitComponentImporter$62, "component"),
	validateSearch: searchSchema$5
});
/**
* Registration page.
*
* Phase 3 removed demo authentication: no account is ever created in the
* browser, no password is stored locally and no session is fabricated. Until
* the backend registration contract is agreed (docs/api-contracts/auth.md) the
* form renders but cannot be submitted.
*/
var $$splitComponentImporter$61 = () => import("./saved-B-WjOZqz.mjs");
var Route$61 = createFileRoute("/saved")({ component: lazyRouteComponent($$splitComponentImporter$61, "component") });
var $$splitComponentImporter$60 = () => import("./settings-BB686fb4.mjs");
var Route$60 = createFileRoute("/settings")({ component: lazyRouteComponent($$splitComponentImporter$60, "component") });
var $$splitComponentImporter$59 = () => import("./support-CljeTRWw.mjs");
var Route$59 = createFileRoute("/support")({ component: lazyRouteComponent($$splitComponentImporter$59, "component") });
var $$splitComponentImporter$58 = () => import("./terms-B_3Cj23y.mjs");
var Route$58 = createFileRoute("/terms")({ component: lazyRouteComponent($$splitComponentImporter$58, "component") });
var $$splitComponentImporter$57 = () => import("./admin-VaHcgRTL.mjs");
var Route$57 = createFileRoute("/admin/")({ component: lazyRouteComponent($$splitComponentImporter$57, "component") });
var $$splitComponentImporter$56 = () => import("./audit-logs-HFXAVQNh.mjs");
var Route$56 = createFileRoute("/admin/audit-logs")({ component: lazyRouteComponent($$splitComponentImporter$56, "component") });
var $$splitComponentImporter$55 = () => import("./inspections-Dv2DAntz.mjs");
var Route$55 = createFileRoute("/admin/inspections")({ component: lazyRouteComponent($$splitComponentImporter$55, "component") });
var $$splitComponentImporter$54 = () => import("./payments-Cm_pE-zn.mjs");
var Route$54 = createFileRoute("/admin/payments")({ component: lazyRouteComponent($$splitComponentImporter$54, "component") });
var $$splitComponentImporter$53 = () => import("./properties-DiPeIukv.mjs");
var Route$53 = createFileRoute("/admin/properties")({ component: lazyRouteComponent($$splitComponentImporter$53, "component") });
var $$splitComponentImporter$52 = () => import("./reports-DdlUQUv8.mjs");
var Route$52 = createFileRoute("/admin/reports")({ component: lazyRouteComponent($$splitComponentImporter$52, "component") });
var $$splitComponentImporter$51 = () => import("./reviews-0Yg5T__V.mjs");
var Route$51 = createFileRoute("/admin/reviews")({ component: lazyRouteComponent($$splitComponentImporter$51, "component") });
var $$splitComponentImporter$50 = () => import("./settings-MzbJiAGS.mjs");
var Route$50 = createFileRoute("/admin/settings")({ component: lazyRouteComponent($$splitComponentImporter$50, "component") });
var $$splitComponentImporter$49 = () => import("./suspensions-gM_wY2bs.mjs");
var Route$49 = createFileRoute("/admin/suspensions")({ component: lazyRouteComponent($$splitComponentImporter$49, "component") });
var $$splitComponentImporter$48 = () => import("./users-miciQwCa.mjs");
var Route$48 = createFileRoute("/admin/users")({ component: lazyRouteComponent($$splitComponentImporter$48, "component") });
var $$splitComponentImporter$47 = () => import("./verification-C2Hbxa8U.mjs");
var Route$47 = createFileRoute("/admin/verification")({ component: lazyRouteComponent($$splitComponentImporter$47, "component") });
var $$splitComponentImporter$46 = () => import("./agent-DmVZKNhl.mjs");
var Route$46 = createFileRoute("/agent/")({ component: lazyRouteComponent($$splitComponentImporter$46, "component") });
var $$splitComponentImporter$45 = () => import("./availability-CDm7X8Qm.mjs");
var Route$45 = createFileRoute("/agent/availability")({ component: lazyRouteComponent($$splitComponentImporter$45, "component") });
var $$splitComponentImporter$44 = () => import("./inspections-Dgqlfd_H.mjs");
var Route$44 = createFileRoute("/agent/inspections")({ component: lazyRouteComponent($$splitComponentImporter$44, "component") });
var $$splitComponentImporter$43 = () => import("./leads-CO1avIug.mjs");
var Route$43 = createFileRoute("/agent/leads")({ component: lazyRouteComponent($$splitComponentImporter$43, "component") });
var $$splitComponentImporter$42 = () => import("./messages-wMvq9Cg6.mjs");
var searchSchema$4 = object({ c: string().optional() });
var Route$42 = createFileRoute("/agent/messages")({
	component: lazyRouteComponent($$splitComponentImporter$42, "component"),
	validateSearch: searchSchema$4
});
var $$splitComponentImporter$41 = () => import("./payments-CIhqikMe.mjs");
var Route$41 = createFileRoute("/agent/payments")({ component: lazyRouteComponent($$splitComponentImporter$41, "component") });
var $$splitComponentImporter$40 = () => import("./profile-WA5CSKjg.mjs");
var Route$40 = createFileRoute("/agent/profile")({ component: lazyRouteComponent($$splitComponentImporter$40, "component") });
var $$splitComponentImporter$39 = () => import("./verification-DdQBPSqK.mjs");
var Route$39 = createFileRoute("/agent/verification")({ component: lazyRouteComponent($$splitComponentImporter$39, "component") });
var $$splitComponentImporter$38 = () => import("./availability-OXGuSSqX.mjs");
var Route$38 = createFileRoute("/inspector/availability")({ component: lazyRouteComponent($$splitComponentImporter$38, "component") });
var $$splitComponentImporter$37 = () => import("./dashboard-_vAtb_LG.mjs");
var Route$37 = createFileRoute("/inspector/dashboard")({ component: lazyRouteComponent($$splitComponentImporter$37, "component") });
var $$splitComponentImporter$36 = () => import("./earnings-CMyZau-j.mjs");
var Route$36 = createFileRoute("/inspector/earnings")({ component: lazyRouteComponent($$splitComponentImporter$36, "component") });
var $$splitComponentImporter$35 = () => import("./messages-OYflXTMT.mjs");
var searchSchema$3 = object({ c: string().optional() });
var Route$35 = createFileRoute("/inspector/messages")({
	component: lazyRouteComponent($$splitComponentImporter$35, "component"),
	validateSearch: searchSchema$3
});
var $$splitComponentImporter$34 = () => import("./payouts-B-n12SwD.mjs");
var Route$34 = createFileRoute("/inspector/payouts")({ component: lazyRouteComponent($$splitComponentImporter$34, "component") });
var $$splitComponentImporter$33 = () => import("./profile-H7OJjJO5.mjs");
var Route$33 = createFileRoute("/inspector/profile")({ component: lazyRouteComponent($$splitComponentImporter$33, "component") });
var $$splitComponentImporter$32 = () => import("./reports-BGGYAQ4K.mjs");
var Route$32 = createFileRoute("/inspector/reports")({ component: lazyRouteComponent($$splitComponentImporter$32, "component") });
var $$splitComponentImporter$31 = () => import("./landlord-Br8H8XEt.mjs");
var Route$31 = createFileRoute("/landlord/")({ component: lazyRouteComponent($$splitComponentImporter$31, "component") });
var $$splitComponentImporter$30 = () => import("./agents-B33HTqEg.mjs");
var Route$30 = createFileRoute("/landlord/agents")({ component: lazyRouteComponent($$splitComponentImporter$30, "component") });
var $$splitComponentImporter$29 = () => import("./inspections-CmfzMc_A.mjs");
var Route$29 = createFileRoute("/landlord/inspections")({ component: lazyRouteComponent($$splitComponentImporter$29, "component") });
var $$splitComponentImporter$28 = () => import("./messages-CXCWRdk5.mjs");
var searchSchema$2 = object({ c: string().optional() });
var Route$28 = createFileRoute("/landlord/messages")({
	component: lazyRouteComponent($$splitComponentImporter$28, "component"),
	validateSearch: searchSchema$2
});
var $$splitComponentImporter$27 = () => import("./payments-CKlgQjpA.mjs");
var Route$27 = createFileRoute("/landlord/payments")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var $$splitComponentImporter$26 = () => import("./profile-Bix_mZmQ.mjs");
var Route$26 = createFileRoute("/landlord/profile")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./verification-DNXlsNZE.mjs");
var Route$25 = createFileRoute("/landlord/verification")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("../_id-DIJTzk_0.mjs");
var searchSchema$1 = object({ from: string().optional() });
var Route$24 = createFileRoute("/people/$id")({
	component: lazyRouteComponent($$splitComponentImporter$24, "component"),
	validateSearch: searchSchema$1
});
var $$splitComponentImporter$23 = () => import("./properties-D9zmk5F2.mjs");
var searchSchema = object({ q: string().optional() });
var Route$23 = createFileRoute("/properties/")({
	component: lazyRouteComponent($$splitComponentImporter$23, "component"),
	validateSearch: searchSchema
});
var $$splitComponentImporter$22 = () => import("../_id-DzMxVCtT.mjs");
var propertySearchSchema = object({
	from: string().optional(),
	inspect: string().optional(),
	i: string().optional()
});
var Route$22 = createFileRoute("/properties/$id")({
	component: lazyRouteComponent($$splitComponentImporter$22, "component"),
	validateSearch: propertySearchSchema
});
var $$splitComponentImporter$21 = () => import("./roommates-aHFiV6kX.mjs");
var Route$21 = createFileRoute("/roommates/")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("../_id-CKd3jTAO.mjs");
var Route$20 = createFileRoute("/roommates/$id")({ component: lazyRouteComponent($$splitComponentImporter$20, "component") });
var $$splitComponentImporter$19 = () => import("./new-Bd5_d6-P.mjs");
var Route$19 = createFileRoute("/roommates/new")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("./settings.index-Bn79eX0H.mjs");
var Route$18 = createFileRoute("/settings/")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./settings.account-lZbdp22A.mjs");
var Route$17 = createFileRoute("/settings/account")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var $$splitComponentImporter$16 = () => import("./settings.legal-DXXPWr10.mjs");
var Route$16 = createFileRoute("/settings/legal")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./settings.notifications-7Jkxu0g6.mjs");
var Route$15 = createFileRoute("/settings/notifications")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./settings.security-WMw3cVd6.mjs");
var Route$14 = createFileRoute("/settings/security")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./settings.verification-CTj6C0MY.mjs");
var Route$13 = createFileRoute("/settings/verification")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./agreements-DbY9v154.mjs");
var Route$12 = createFileRoute("/admin/agreements/")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("../_id-BEOl5cqF.mjs");
var Route$11 = createFileRoute("/admin/agreements/$id")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./agreements-Q1Ww0reu.mjs");
var Route$10 = createFileRoute("/agent/agreements/")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("../_id-Bt2-0KO8.mjs");
var Route$9 = createFileRoute("/agent/agreements/$id")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./properties-KPOF2z0F.mjs");
var Route$8 = createFileRoute("/agent/properties/")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./new-COZA0ptE.mjs");
var Route$7 = createFileRoute("/agent/properties/new")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./inspections-C9_JTopn.mjs");
var Route$6 = createFileRoute("/inspector/inspections/")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("../_id-CDUZH0RB.mjs");
var Route$5 = createFileRoute("/inspector/inspections/$id")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./agreements-C6kP25aj.mjs");
var Route$4 = createFileRoute("/landlord/agreements/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("../_id-yoPxusgH.mjs");
var Route$3 = createFileRoute("/landlord/agreements/$id")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./properties-CI_N5crp.mjs");
var Route$2 = createFileRoute("/landlord/properties/")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("../_id-BwzZjEpm.mjs");
var Route$1 = createFileRoute("/landlord/properties/$id")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./new-wfql-bVl.mjs");
var Route = createFileRoute("/landlord/properties/new")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var IndexRoute = Route$77.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$78
});
var AboutRoute = Route$76.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => Route$78
});
var ContactRoute = Route$75.update({
	id: "/contact",
	path: "/contact",
	getParentRoute: () => Route$78
});
var DashboardRoute = Route$74.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => Route$78
});
var FaqRoute = Route$73.update({
	id: "/faq",
	path: "/faq",
	getParentRoute: () => Route$78
});
var ForgotPasswordRoute = Route$72.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$78
});
var HelpRoute = Route$71.update({
	id: "/help",
	path: "/help",
	getParentRoute: () => Route$78
});
var HowItWorksRoute = Route$70.update({
	id: "/how-it-works",
	path: "/how-it-works",
	getParentRoute: () => Route$78
});
var InspectionsRoute = Route$69.update({
	id: "/inspections",
	path: "/inspections",
	getParentRoute: () => Route$78
});
var LoginRoute = Route$68.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$78
});
var MessagesRoute = Route$67.update({
	id: "/messages",
	path: "/messages",
	getParentRoute: () => Route$78
});
var PaymentsRoute = Route$66.update({
	id: "/payments",
	path: "/payments",
	getParentRoute: () => Route$78
});
var PricingRoute = Route$65.update({
	id: "/pricing",
	path: "/pricing",
	getParentRoute: () => Route$78
});
var PrivacyRoute = Route$64.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$78
});
var ProfileRoute = Route$63.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => Route$78
});
var RegisterRoute = Route$62.update({
	id: "/register",
	path: "/register",
	getParentRoute: () => Route$78
});
var SavedRoute = Route$61.update({
	id: "/saved",
	path: "/saved",
	getParentRoute: () => Route$78
});
var SettingsRoute = Route$60.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => Route$78
});
var SupportRoute = Route$59.update({
	id: "/support",
	path: "/support",
	getParentRoute: () => Route$78
});
var TermsRoute = Route$58.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$78
});
var AdminIndexRoute = Route$57.update({
	id: "/admin/",
	path: "/admin/",
	getParentRoute: () => Route$78
});
var AdminAuditLogsRoute = Route$56.update({
	id: "/admin/audit-logs",
	path: "/admin/audit-logs",
	getParentRoute: () => Route$78
});
var AdminInspectionsRoute = Route$55.update({
	id: "/admin/inspections",
	path: "/admin/inspections",
	getParentRoute: () => Route$78
});
var AdminPaymentsRoute = Route$54.update({
	id: "/admin/payments",
	path: "/admin/payments",
	getParentRoute: () => Route$78
});
var AdminPropertiesRoute = Route$53.update({
	id: "/admin/properties",
	path: "/admin/properties",
	getParentRoute: () => Route$78
});
var AdminReportsRoute = Route$52.update({
	id: "/admin/reports",
	path: "/admin/reports",
	getParentRoute: () => Route$78
});
var AdminReviewsRoute = Route$51.update({
	id: "/admin/reviews",
	path: "/admin/reviews",
	getParentRoute: () => Route$78
});
var AdminSettingsRoute = Route$50.update({
	id: "/admin/settings",
	path: "/admin/settings",
	getParentRoute: () => Route$78
});
var AdminSuspensionsRoute = Route$49.update({
	id: "/admin/suspensions",
	path: "/admin/suspensions",
	getParentRoute: () => Route$78
});
var AdminUsersRoute = Route$48.update({
	id: "/admin/users",
	path: "/admin/users",
	getParentRoute: () => Route$78
});
var AdminVerificationRoute = Route$47.update({
	id: "/admin/verification",
	path: "/admin/verification",
	getParentRoute: () => Route$78
});
var AgentIndexRoute = Route$46.update({
	id: "/agent/",
	path: "/agent/",
	getParentRoute: () => Route$78
});
var AgentAvailabilityRoute = Route$45.update({
	id: "/agent/availability",
	path: "/agent/availability",
	getParentRoute: () => Route$78
});
var AgentInspectionsRoute = Route$44.update({
	id: "/agent/inspections",
	path: "/agent/inspections",
	getParentRoute: () => Route$78
});
var AgentLeadsRoute = Route$43.update({
	id: "/agent/leads",
	path: "/agent/leads",
	getParentRoute: () => Route$78
});
var AgentMessagesRoute = Route$42.update({
	id: "/agent/messages",
	path: "/agent/messages",
	getParentRoute: () => Route$78
});
var AgentPaymentsRoute = Route$41.update({
	id: "/agent/payments",
	path: "/agent/payments",
	getParentRoute: () => Route$78
});
var AgentProfileRoute = Route$40.update({
	id: "/agent/profile",
	path: "/agent/profile",
	getParentRoute: () => Route$78
});
var AgentVerificationRoute = Route$39.update({
	id: "/agent/verification",
	path: "/agent/verification",
	getParentRoute: () => Route$78
});
var InspectorAvailabilityRoute = Route$38.update({
	id: "/inspector/availability",
	path: "/inspector/availability",
	getParentRoute: () => Route$78
});
var InspectorDashboardRoute = Route$37.update({
	id: "/inspector/dashboard",
	path: "/inspector/dashboard",
	getParentRoute: () => Route$78
});
var InspectorEarningsRoute = Route$36.update({
	id: "/inspector/earnings",
	path: "/inspector/earnings",
	getParentRoute: () => Route$78
});
var InspectorMessagesRoute = Route$35.update({
	id: "/inspector/messages",
	path: "/inspector/messages",
	getParentRoute: () => Route$78
});
var InspectorPayoutsRoute = Route$34.update({
	id: "/inspector/payouts",
	path: "/inspector/payouts",
	getParentRoute: () => Route$78
});
var InspectorProfileRoute = Route$33.update({
	id: "/inspector/profile",
	path: "/inspector/profile",
	getParentRoute: () => Route$78
});
var InspectorReportsRoute = Route$32.update({
	id: "/inspector/reports",
	path: "/inspector/reports",
	getParentRoute: () => Route$78
});
var LandlordIndexRoute = Route$31.update({
	id: "/landlord/",
	path: "/landlord/",
	getParentRoute: () => Route$78
});
var LandlordAgentsRoute = Route$30.update({
	id: "/landlord/agents",
	path: "/landlord/agents",
	getParentRoute: () => Route$78
});
var LandlordInspectionsRoute = Route$29.update({
	id: "/landlord/inspections",
	path: "/landlord/inspections",
	getParentRoute: () => Route$78
});
var LandlordMessagesRoute = Route$28.update({
	id: "/landlord/messages",
	path: "/landlord/messages",
	getParentRoute: () => Route$78
});
var LandlordPaymentsRoute = Route$27.update({
	id: "/landlord/payments",
	path: "/landlord/payments",
	getParentRoute: () => Route$78
});
var LandlordProfileRoute = Route$26.update({
	id: "/landlord/profile",
	path: "/landlord/profile",
	getParentRoute: () => Route$78
});
var LandlordVerificationRoute = Route$25.update({
	id: "/landlord/verification",
	path: "/landlord/verification",
	getParentRoute: () => Route$78
});
var PeopleIdRoute = Route$24.update({
	id: "/people/$id",
	path: "/people/$id",
	getParentRoute: () => Route$78
});
var PropertiesIndexRoute = Route$23.update({
	id: "/properties/",
	path: "/properties/",
	getParentRoute: () => Route$78
});
var PropertiesIdRoute = Route$22.update({
	id: "/properties/$id",
	path: "/properties/$id",
	getParentRoute: () => Route$78
});
var RoommatesIndexRoute = Route$21.update({
	id: "/roommates/",
	path: "/roommates/",
	getParentRoute: () => Route$78
});
var RoommatesIdRoute = Route$20.update({
	id: "/roommates/$id",
	path: "/roommates/$id",
	getParentRoute: () => Route$78
});
var RoommatesNewRoute = Route$19.update({
	id: "/roommates/new",
	path: "/roommates/new",
	getParentRoute: () => Route$78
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
	getParentRoute: () => Route$78
});
var AdminAgreementsIdRoute = Route$11.update({
	id: "/admin/agreements/$id",
	path: "/admin/agreements/$id",
	getParentRoute: () => Route$78
});
var AgentAgreementsIndexRoute = Route$10.update({
	id: "/agent/agreements/",
	path: "/agent/agreements/",
	getParentRoute: () => Route$78
});
var AgentAgreementsIdRoute = Route$9.update({
	id: "/agent/agreements/$id",
	path: "/agent/agreements/$id",
	getParentRoute: () => Route$78
});
var AgentPropertiesIndexRoute = Route$8.update({
	id: "/agent/properties/",
	path: "/agent/properties/",
	getParentRoute: () => Route$78
});
var AgentPropertiesNewRoute = Route$7.update({
	id: "/agent/properties/new",
	path: "/agent/properties/new",
	getParentRoute: () => Route$78
});
var InspectorInspectionsIndexRoute = Route$6.update({
	id: "/inspector/inspections/",
	path: "/inspector/inspections/",
	getParentRoute: () => Route$78
});
var InspectorInspectionsIdRoute = Route$5.update({
	id: "/inspector/inspections/$id",
	path: "/inspector/inspections/$id",
	getParentRoute: () => Route$78
});
var LandlordAgreementsIndexRoute = Route$4.update({
	id: "/landlord/agreements/",
	path: "/landlord/agreements/",
	getParentRoute: () => Route$78
});
var LandlordAgreementsIdRoute = Route$3.update({
	id: "/landlord/agreements/$id",
	path: "/landlord/agreements/$id",
	getParentRoute: () => Route$78
});
var LandlordPropertiesIndexRoute = Route$2.update({
	id: "/landlord/properties/",
	path: "/landlord/properties/",
	getParentRoute: () => Route$78
});
var LandlordPropertiesIdRoute = Route$1.update({
	id: "/landlord/properties/$id",
	path: "/landlord/properties/$id",
	getParentRoute: () => Route$78
});
var LandlordPropertiesNewRoute = Route.update({
	id: "/landlord/properties/new",
	path: "/landlord/properties/new",
	getParentRoute: () => Route$78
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
var routeTree = Route$78._addFileChildren(rootRouteChildren)._addFileTypes();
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
export { Logo as C, Route$69 as S, Route$28 as _, SheetHeader as a, Route$62 as b, Route$1 as c, Route$9 as d, Route$11 as f, Route$24 as g, Route$23 as h, SheetContent as i, Route$3 as l, Route$22 as m, PublicShell as n, SheetTitle as o, Route$20 as p, Sheet as r, SheetTrigger as s, router_exports as t, Route$5 as u, Route$35 as v, Route$67 as x, Route$42 as y };
