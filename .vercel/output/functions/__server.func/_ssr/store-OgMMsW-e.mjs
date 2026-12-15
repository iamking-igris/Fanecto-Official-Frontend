import { n as persist, r as createWithEqualityFn, t as shallow } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store-OgMMsW-e.js
/** Vite injects `import.meta.env`; Node (test runners) falls back to `process.env`. */
var viteEnv = {
	"BASE_URL": "/",
	"DEV": false,
	"MODE": "production",
	"PROD": true,
	"SSR": true,
	"TSS_DEV_SERVER": "false",
	"TSS_DEV_SSR_STYLES_BASEPATH": "/",
	"TSS_DEV_SSR_STYLES_ENABLED": "true",
	"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
	"TSS_INLINE_CSS_ENABLED": "false",
	"TSS_ROUTER_BASEPATH": "",
	"TSS_SERVER_FN_BASE": "/_serverFn/",
	"VITE_API_BASE_URL": "https://fanecto-backend.onrender.com",
	"VITE_GOOGLE_MAPS_API_KEY": ""
};
function readVar(name) {
	const fromVite = viteEnv[name];
	if (typeof fromVite === "string") return fromVite;
	if (typeof process !== "undefined" && typeof process.env?.[name] === "string") return process.env[name];
}
/**
* Backend origin, normalised: whitespace stripped and trailing slashes removed.
* Returns an empty string when the environment declares no backend.
*/
function apiBaseUrl() {
	const configured = (readVar("VITE_API_BASE_URL") ?? "").replace(/\s+/g, "").replace(/\/+$/, "");
	if (configured) try {
		const url = new URL(configured);
		const hostname = url.hostname.toLowerCase();
		const loopback = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]";
		if (viteEnv.PROD === true && (loopback || url.protocol !== "https:")) return "";
		if (url.protocol !== "https:" && url.protocol !== "http:") return "";
		return url.toString().replace(/\/+$/, "");
	} catch {
		return "";
	}
	return "";
}
/**
* True once this environment declares a backend origin.
*
* When false the API client must refuse to issue network calls and surface an
* explicit "not configured" state instead. The frontend must never fabricate a
* response to paper over an unreachable or unbuilt backend.
*/
function isBackendConfigured() {
	return apiBaseUrl().length > 0;
}
function apiConfigurationErrorMessage() {
	if (viteEnv.PROD === true) return "Fanecto API is not configured. Set VITE_API_BASE_URL to the deployed FastAPI HTTPS origin.";
	return "Fanecto API is not configured.";
}
var ApiError = class extends Error {
	kind;
	/** HTTP status, or null when the request never reached the backend. */
	status;
	/** Raw body for diagnostics/logging. Do not render this to users. */
	raw;
	/** Provisional field errors — not an agreed contract. */
	fieldErrors;
	constructor(init) {
		super(init.message, init.cause === void 0 ? void 0 : { cause: init.cause });
		this.name = "ApiError";
		this.kind = init.kind;
		this.status = init.status ?? null;
		this.raw = init.raw ?? null;
		this.fieldErrors = init.fieldErrors ?? [];
	}
	/** True when retrying the same request could plausibly succeed. */
	get retryable() {
		return this.kind === "network" || this.kind === "timeout" || this.kind === "server" || this.kind === "not_configured";
	}
};
function isApiError(e) {
	return e instanceof ApiError;
}
/** Map an HTTP status to a failure kind. Pure HTTP semantics — no invention. */
function kindForStatus(status) {
	if (status === 401) return "unauthorized";
	if (status === 403) return "forbidden";
	if (status === 404) return "not_found";
	if (status === 409) return "conflict";
	if (status === 422) return "validation";
	if (status >= 500) return "server";
	if (status >= 400) return "unknown";
	return "unknown";
}
/**
* User-facing copy for each failure kind.
* Wording is deliberately non-technical and never exposes server internals.
*/
var KIND_MESSAGE = {
	not_configured: "This isn’t connected to the backend yet.",
	network: "Can’t reach the server. Check your connection and try again.",
	timeout: "That took too long. Please try again.",
	cancelled: "Request cancelled.",
	unauthorized: "Your session has expired. Please sign in again.",
	forbidden: "You don’t have permission to do that.",
	not_found: "We couldn’t find what you were looking for.",
	conflict: "That change conflicts with the current state. Refresh and try again.",
	validation: "Please check the highlighted fields and try again.",
	server: "Something went wrong on our side. Please try again.",
	unknown: "Something went wrong. Please try again."
};
/** Safe end-user message — never leaks raw response bodies. */
function userMessageFor(kind) {
	return KIND_MESSAGE[kind];
}
/** Best-effort extraction of field errors from an unagreed response envelope. */
function parseFieldErrors(raw) {
	if (!raw) return [];
	let parsed;
	try {
		parsed = JSON.parse(raw);
	} catch {
		return [];
	}
	if (!parsed || typeof parsed !== "object") return [];
	const container = parsed;
	const detail = container.detail ?? container.errors;
	if (typeof detail === "string") return [{ message: detail }];
	if (!Array.isArray(detail)) return [];
	const out = [];
	for (const entry of detail) {
		if (!entry || typeof entry !== "object") continue;
		const e = entry;
		const message = typeof e.msg === "string" ? e.msg : typeof e.message === "string" ? e.message : null;
		if (!message) continue;
		const loc = Array.isArray(e.loc) ? e.loc.filter((x) => typeof x === "string") : [];
		const field = loc.length > 1 ? loc.slice(1).join(".") : loc.length === 1 ? String(loc[0]) : void 0;
		out.push(field ? {
			field,
			message
		} : { message });
	}
	return out;
}
/**
* API access-token holder.
*
* The backend issues a stateless JWT (HS256, 60-minute TTL) in the
* `TokenResponse` of register/login; there is no cookie and no refresh
* endpoint, so the client owns the token.
*
* Storage: **sessionStorage** (per tab). This satisfies the session policy —
* a page refresh within the tab restores the token and `GET /auth/me` can
* revalidate it — while keeping the token out of `localStorage` (shared across
* tabs, longer-lived) and never persisting passwords. The tab closing clears
* it. SSR has no `sessionStorage`; reads degrade to null (signed out), and the
* authenticated UI only upgrades after the client-side bootstrap runs, so the
* server-rendered HTML never claims a session it cannot prove.
*/
var STORAGE_KEY = "fanecto.access.token";
function readStoredToken() {
	try {
		if (typeof sessionStorage === "undefined") return null;
		return sessionStorage.getItem(STORAGE_KEY);
	} catch {
		return null;
	}
}
var accessToken = readStoredToken();
/** Current bearer token, or null when signed out. */
function getAccessToken() {
	return accessToken;
}
/**
* Record the token returned by a successful authentication call.
* Pass null to sign out. Persists for the tab session only.
*/
function setAccessToken(token) {
	accessToken = token;
	try {
		if (typeof sessionStorage === "undefined") return;
		if (token) sessionStorage.setItem(STORAGE_KEY, token);
		else sessionStorage.removeItem(STORAGE_KEY);
	} catch {}
}
function hasAccessToken() {
	return accessToken !== null;
}
/** Test/seam helper — clears state between cases. */
function clearAccessToken() {
	setAccessToken(null);
}
var unauthorizedListeners = /* @__PURE__ */ new Set();
/**
* Subscribe to "backend rejected our credentials" events (HTTP 401).
* The app bootstrap uses this to drop local session state and route to sign-in.
* Returns an unsubscribe function.
*/
function onUnauthorized(listener) {
	unauthorizedListeners.add(listener);
	return () => unauthorizedListeners.delete(listener);
}
/** Called by the API client when a response is 401. */
function emitUnauthorized() {
	for (const listener of [...unauthorizedListeners]) listener();
}
/**
* Central Fanecto API client.
*
* Every backend call in this application goes through here. Nothing else in
* `src/` may call `fetch` against the API origin.
*
* Guarantees:
*  - base URL comes from `VITE_API_BASE_URL` (never hardcoded)
*  - no API keys or backend secrets exist in this file or any caller
*  - a bearer token is attached only when the caller opts in
*  - every failure rejects with an `ApiError` carrying a safe `kind`
*  - requests are cancellable (`signal`) and time out on a deadline
*  - a 401 clears the token and notifies subscribers exactly once per response
*
* This module defines transport only. Endpoint paths and payload shapes live in
* the per-domain service modules under `src/api/services/`, and are only added
* once the corresponding backend contract is agreed.
*/
/** Default deadline for a single request. */
var DEFAULT_TIMEOUT_MS = 15e3;
var ApiNotConfiguredError = class extends ApiError {
	constructor(message = apiConfigurationErrorMessage()) {
		super({
			kind: "not_configured",
			message,
			status: null
		});
		this.name = "ApiNotConfiguredError";
	}
};
function buildUrl(path, query) {
	const base = apiBaseUrl();
	const normalisedPath = path.startsWith("/") ? path : `/${path}`;
	const url = new URL(`${base}${normalisedPath}`);
	if (query) for (const [key, value] of Object.entries(query)) {
		if (value === void 0 || value === null) continue;
		url.searchParams.set(key, String(value));
	}
	return url.toString();
}
/** Compose caller cancellation with the timeout deadline. */
function composeSignal(callerSignal, timeoutMs) {
	const controller = new AbortController();
	let didTimeout = false;
	const timer = setTimeout(() => {
		didTimeout = true;
		controller.abort();
	}, timeoutMs);
	const onCallerAbort = () => controller.abort();
	if (callerSignal) {
		if (callerSignal.aborted) controller.abort();
		else callerSignal.addEventListener("abort", onCallerAbort, { once: true });
	}
	return {
		signal: controller.signal,
		dispose: () => {
			clearTimeout(timer);
			callerSignal?.removeEventListener("abort", onCallerAbort);
		},
		timedOut: () => didTimeout
	};
}
function transportError(kind, cause) {
	return new ApiError({
		kind,
		message: userMessageFor(kind),
		status: null,
		cause
	});
}
/**
* Perform an API request.
*
* Resolves with the parsed body (or `ApiResult` for non-JSON types).
* Rejects with `ApiError` for every failure mode.
*/
async function request(options) {
	const { method = "GET", path, query, body, signal, timeoutMs = DEFAULT_TIMEOUT_MS, headers = {}, auth = true, responseType = "json" } = options;
	if (!isBackendConfigured()) throw new ApiNotConfiguredError();
	const url = buildUrl(path, query);
	const requestHeaders = {
		Accept: "application/json",
		...headers
	};
	if (body !== void 0 && requestHeaders["Content-Type"] === void 0) requestHeaders["Content-Type"] = "application/json";
	if (auth) {
		const token = getAccessToken();
		if (token) requestHeaders.Authorization = `Bearer ${token}`;
	}
	const { signal: composed, dispose, timedOut } = composeSignal(signal, timeoutMs);
	let response;
	try {
		response = await fetch(url, {
			method,
			headers: requestHeaders,
			body: body === void 0 ? void 0 : JSON.stringify(body),
			signal: composed
		});
	} catch (cause) {
		if (signal?.aborted && !timedOut()) {
			dispose();
			throw transportError("cancelled", cause);
		}
		if (timedOut()) {
			dispose();
			throw transportError("timeout", cause);
		}
		dispose();
		throw transportError("network", cause);
	} finally {
		dispose();
	}
	return handleResponse(response, responseType);
}
async function handleResponse(response, responseType) {
	const { status } = response;
	if (status === 401) {
		setAccessToken(null);
		emitUnauthorized();
	}
	let raw = null;
	if (responseType !== "none") try {
		raw = await response.text();
	} catch {
		raw = null;
	}
	if (!response.ok) {
		const fieldErrors = status === 422 ? parseFieldErrors(raw) : [];
		const kind = kindForStatus(status);
		throw new ApiError({
			kind,
			message: fieldErrors.length > 0 ? fieldErrors[0].message : userMessageFor(kind),
			status,
			raw,
			fieldErrors
		});
	}
	if (responseType === "none" || status === 204 || raw === null || raw === "") return;
	if (responseType === "text") return raw;
	try {
		return JSON.parse(raw);
	} catch (cause) {
		throw new ApiError({
			kind: "server",
			message: userMessageFor("server"),
			status,
			raw,
			cause
		});
	}
}
/** Verb helpers. Thin wrappers so call sites read clearly. */
var api = {
	get: (path, options = {}) => request({
		...options,
		path,
		method: "GET"
	}),
	post: (path, body, options = {}) => request({
		...options,
		path,
		method: "POST",
		body
	}),
	put: (path, body, options = {}) => request({
		...options,
		path,
		method: "PUT",
		body
	}),
	patch: (path, body, options = {}) => request({
		...options,
		path,
		method: "PATCH",
		body
	}),
	delete: (path, options = {}) => request({
		...options,
		path,
		method: "DELETE"
	})
};
/**
* Upload raw bytes to a presigned slot.
*
* This is the only place outside `request()` that touches the network, and it
* exists because an upload body is not JSON and a presigned URL can be
* off-origin. Failures reject with the same `ApiError` model.
*/
async function upload(options) {
	const { url, method = "PUT", bytes, headers = {}, auth = false, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;
	const requestHeaders = { ...headers };
	if (auth) {
		const token = getAccessToken();
		if (token) requestHeaders.Authorization = `Bearer ${token}`;
	}
	const { signal: composed, dispose, timedOut } = composeSignal(signal, timeoutMs);
	let response;
	try {
		response = await fetch(url, {
			method,
			headers: requestHeaders,
			body: bytes,
			signal: composed
		});
	} catch (cause) {
		if (signal?.aborted && !timedOut()) {
			dispose();
			throw transportError("cancelled", cause);
		}
		if (timedOut()) {
			dispose();
			throw transportError("timeout", cause);
		}
		dispose();
		throw transportError("network", cause);
	} finally {
		dispose();
	}
	return handleResponse(response, "json");
}
/**
* Authentication service — the ONLY module that talks to `/api/v1/auth/*`.
*
* Contract: see `src/api/contracts.ts` (auth.register, auth.session, auth.login,
* me.get — all `agreed`) and `docs/integration/INTEGRATION_AUDIT.md`.
*
* The backend is authoritative: this module never decides who the user is — it
* only relays credentials, stores the returned JWT (tab-scoped, see session.ts)
* and maps the backend's `UserPublic` into the frontend's `User` shape.
* Unknown/absent profile fields map to neutral defaults (empty strings), never
* to fabricated content.
*/
var KNOWN_ROLES = [
	"student",
	"seeker",
	"landlord",
	"agent",
	"inspector",
	"admin"
];
var KNOWN_ACCOUNT_STATUSES = /* @__PURE__ */ new Set([
	"active",
	"suspended",
	"restricted"
]);
var KNOWN_VERIFICATION_STATUSES = /* @__PURE__ */ new Set([
	"unverified",
	"pending",
	"verified",
	"rejected",
	"suspended",
	"expired"
]);
/**
* Backend `UserPublic` → frontend `User`.
*
* Fields the backend does not carry (city, area, bio, school…) default to
* empty strings — the UI treats those as "not provided". Nothing is invented.
*/
function toFanectoUser(dto) {
	const fallbackFirst = dto.display_name?.split(" ")[0] ?? "";
	const fallbackLast = dto.display_name?.split(" ").slice(1).join(" ") ?? "";
	return {
		id: dto.id,
		role: KNOWN_ROLES.includes(dto.role) ? dto.role : "seeker",
		firstName: dto.first_name ?? fallbackFirst,
		lastName: dto.last_name ?? fallbackLast,
		displayName: dto.display_name || [dto.first_name, dto.last_name].filter(Boolean).join(" "),
		email: dto.email,
		phone: dto.phone ?? "",
		avatar: dto.avatar_url ?? "",
		city: "",
		area: "",
		bio: "",
		accountStatus: KNOWN_ACCOUNT_STATUSES.has(dto.account_status) ? dto.account_status : "active",
		verificationStatus: KNOWN_VERIFICATION_STATUSES.has(dto.verification_status) ? dto.verification_status : "unverified",
		fanectoVerified: dto.fanecto_verified,
		joinedAt: ""
	};
}
/** POST /api/v1/auth/register → token + user; token is stored for this tab. */
async function register(input) {
	const dto = await api.post("/api/v1/auth/register", {
		email: input.email,
		password: input.password,
		first_name: input.firstName,
		last_name: input.lastName,
		...input.phone ? { phone: input.phone } : {},
		role: input.role
	}, { auth: false });
	setAccessToken(dto.access_token);
	return toFanectoUser(dto.user);
}
/** POST /api/v1/auth/login → token + user; token is stored for this tab. */
async function login(input) {
	const dto = await api.post("/api/v1/auth/login", {
		email: input.email,
		password: input.password
	}, { auth: false });
	setAccessToken(dto.access_token);
	return toFanectoUser(dto.user);
}
/** GET /api/v1/auth/me — session revalidation. Rejects with ApiError (401 …). */
async function fetchMe() {
	return toFanectoUser(await api.get("/api/v1/auth/me"));
}
/**
* PATCH /api/v1/auth/me — self-service profile edit (agreed `me.update`).
* The backend's ProfileUpdate accepts only first/last name, phone,
* display_name and avatar_object_key; role, email, account_status,
* verification_status and fanecto_verified are absent from the model and can
* never be set here. Only the keys the caller passes are transmitted.
*/
async function updateMe(input) {
	const body = {};
	if (input.firstName !== void 0) body.first_name = input.firstName;
	if (input.lastName !== void 0) body.last_name = input.lastName;
	if (input.phone !== void 0) body.phone = input.phone;
	if (input.displayName !== void 0) body.display_name = input.displayName;
	if (input.avatarObjectKey !== void 0) body.avatar_object_key = input.avatarObjectKey;
	return toFanectoUser(await api.patch("/api/v1/auth/me", body));
}
/**
* POST /api/v1/auth/me/identity-verification — submits for review
* (agreed `me.verifyIdentity`). The backend sets verification_status to
* "pending" and returns 409 when already verified; the returned user is the
* server's new state, never constructed client-side.
*/
async function submitIdentityVerification(documentLabel) {
	return toFanectoUser(await api.post("/api/v1/auth/me/identity-verification", { document_label: documentLabel ?? null }));
}
/**
* GET /api/v1/auth/google — begins the backend's PKCE flow.
* Returns `{configured:false, message}` when GOOGLE_* env is missing; the UI
* must surface that honestly instead of faking a Google session.
*/
function startGoogle() {
	return api.get("/api/v1/auth/google", { auth: false });
}
var RENTAL_FEE_RATE = .05;
var INSPECTION_PLATFORM_RATE = .2;
var ROOMMATE_CONNECTION_FEE = 3e3;
var PROPERTY_TYPES = [
	{
		value: "self-contain",
		label: "Self-contain"
	},
	{
		value: "mini-flat",
		label: "Mini-flat"
	},
	{
		value: "studio",
		label: "Studio"
	},
	{
		value: "flat",
		label: "Flat / apartment"
	},
	{
		value: "shared-room",
		label: "Shared room"
	},
	{
		value: "duplex",
		label: "Duplex"
	},
	{
		value: "bungalow",
		label: "Bungalow"
	}
];
var AMENITIES = [
	"Running water",
	"Prepaid meter",
	"Generator",
	"Estate security",
	"Fitted kitchen",
	"Wardrobe",
	"Parking",
	"Wi-Fi",
	"Pop ceiling",
	"Tiled floors",
	"Water heater",
	"Air conditioning",
	"Balcony",
	"Close to campus",
	"Furnished"
];
var SCHOOLS = [
	"University of Lagos (UNILAG)",
	"University of Ibadan (UI)",
	"Obafemi Awolowo University (OAU)",
	"University of Nigeria, Nsukka (UNN)",
	"Ahmadu Bello University (ABU)",
	"Lagos State University (LASU)",
	"University of Abuja",
	"University of Port Harcourt",
	"Covenant University",
	"University of Benin (UNIBEN)"
];
var ROLE_HOME = {
	student: "/dashboard",
	seeker: "/dashboard",
	landlord: "/landlord",
	agent: "/agent",
	inspector: "/inspector/dashboard",
	admin: "/admin"
};
var ROLE_LABEL = {
	student: "Student",
	seeker: "Apartment seeker",
	landlord: "Landlord",
	agent: "Agent",
	inspector: "Inspector",
	admin: "Admin"
};
/** Roommate post hostel amenities (not lifestyle preferences) */
var HOSTEL_AMENITIES = [
	"Starlink",
	"Solar pumping water",
	"General generator",
	"Fence & gated",
	"Wardrobe",
	"Cabinet",
	"Light",
	"Security"
];
/**
* Central inspection fee maths for Fanecto.
* Locked split: 20% Fanecto / 80% inspector on the inspection fee basis.
* Transport treatment is PROVISIONAL — product has not locked whether transport
* enters the 20/80 split. Keep all call sites on this helper so policy can change once.
*/
/** Provisional until Fanecto locks the rule. Default: transport included in split basis. */
var TRANSPORT_SPLIT_POLICY = "include_in_split";
function intNaira(n) {
	return Math.max(0, Math.round(n));
}
/**
* Compute totals and fee split for an inspection quote / payment.
* Never applies the 5% rental fee or ₦3,000 roommate fee.
*/
function computeInspectionFees(lines) {
	const inspectionFee = intNaira(lines.inspectionFee);
	const transportFee = intNaira(lines.transportFee ?? 0);
	const otherFee = intNaira(lines.otherFee ?? 0);
	const totalPayable = inspectionFee + transportFee + otherFee;
	let splitBasis = inspectionFee;
	splitBasis = inspectionFee + transportFee + otherFee;
	const fanectoShare = intNaira(splitBasis * INSPECTION_PLATFORM_RATE);
	let inspectorShare;
	inspectorShare = totalPayable - fanectoShare;
	return {
		inspectionFee,
		transportFee,
		otherFee,
		otherLabel: lines.otherLabel,
		totalPayable,
		splitBasis,
		fanectoShare,
		inspectorShare,
		transportPolicyProvisional: true,
		transportPolicy: TRANSPORT_SPLIT_POLICY
	};
}
/** Backward-compatible wrapper used across existing UI. */
function inspectionSplit(fee) {
	const b = computeInspectionFees({ inspectionFee: fee });
	return {
		fanecto: b.fanectoShare,
		inspector: b.inspectorShare
	};
}
function formatNaira(amount) {
	return new Intl.NumberFormat("en-NG", {
		style: "currency",
		currency: "NGN",
		maximumFractionDigits: 0
	}).format(amount);
}
function rentalFee(grossRent) {
	return Math.round(grossRent * RENTAL_FEE_RATE);
}
function rentalTotal(grossRent) {
	return grossRent + rentalFee(grossRent);
}
function propertyTypeLabel(type) {
	return {
		"self-contain": "Self-contain",
		"mini-flat": "Mini-flat",
		studio: "Studio",
		flat: "Flat",
		"shared-room": "Shared room",
		duplex: "Duplex",
		bungalow: "Bungalow"
	}[type];
}
function bedsLabel(n) {
	if (n === 0) return "Room";
	return n === 1 ? "1 bed" : `${n} beds`;
}
function formatDate(iso) {
	return new Date(iso).toLocaleDateString("en-NG", {
		day: "numeric",
		month: "short",
		year: "numeric"
	});
}
function formatDateTime(iso) {
	return new Date(iso).toLocaleString("en-NG", {
		day: "numeric",
		month: "short",
		hour: "2-digit",
		minute: "2-digit"
	});
}
function relativeTime(iso) {
	const diff = Date.now() - new Date(iso).getTime();
	const mins = Math.round(diff / 6e4);
	if (mins < 1) return "Just now";
	if (mins < 60) return `${mins}m ago`;
	const hours = Math.round(mins / 60);
	if (hours < 24) return `${hours}h ago`;
	const days = Math.round(hours / 24);
	if (days < 14) return `${days}d ago`;
	return formatDate(iso);
}
function paymentStatusLabel(status) {
	return {
		initiated: "Initiated",
		processing: "Processing",
		captured: "Captured",
		settlement_pending: "Settlement pending",
		settled: "Settled",
		failed: "Failed",
		cancelled: "Cancelled",
		refunded: "Refunded",
		disputed: "Disputed"
	}[status];
}
function inspectionStatusLabel(status) {
	return {
		requested: "Pending",
		payment_pending: "Payment required",
		paid: "Awaiting inspector",
		awaiting_confirmation: "Awaiting inspector",
		awaiting_property_authorization: "Awaiting property authorization",
		confirmed: "Confirmed",
		scheduled: "Upcoming",
		in_progress: "In progress",
		completed: "Completed",
		report_ready: "Completed · report ready",
		settlement_pending: "Payout processing",
		settled: "Settled",
		declined: "Inspector declined",
		access_declined: "Access declined",
		cancelled: "Cancelled",
		no_show: "No-show",
		disputed: "Disputed"
	}[status];
}
function verificationLabel(status) {
	return {
		unverified: "Unverified",
		pending: "Pending review",
		verified: "Verified",
		rejected: "Rejected",
		suspended: "Suspended",
		expired: "Expired"
	}[status];
}
function propertyStatusLabel(status) {
	return {
		draft: "Draft",
		pending: "Pending eligibility",
		published: "Published",
		reserved: "Reserved",
		rented: "Rented",
		unavailable: "Unavailable",
		archived: "Archived"
	}[status];
}
function agreementStatusLabel(status) {
	return {
		draft: "Draft",
		sent: "Sent",
		negotiating: "Negotiating",
		accepted: "Accepted",
		active: "Active",
		ended: "Ended",
		rejected: "Rejected"
	}[status];
}
function initials(name) {
	return name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
}
var PHONE_RE = /(\+?234|0)\s?\d{3}\s?\d{3}\s?\d{4}/;
var CONTACT_HINT = /\b(whatsapp|wa\.me|telegram|call me|my number|phone number|meet off platform)\b/i;
function detectCircumvention(text) {
	if (PHONE_RE.test(text) || CONTACT_HINT.test(text)) return "Sharing contact details in a rental conversation can be used to move the transaction off Fanecto and avoid the 5% platform fee.";
	return null;
}
/**
* Properties service — the ONLY module that talks to `/api/v1/properties/*`.
*
* Contract: `src/api/contracts.ts` (properties.* — list/get/create/update/
* draft/publish/mine/toggleSave/unsave/saved are `agreed`; setStatus and
* setAvailability are NOT — see notes there) and
* `docs/integration/INTEGRATION_AUDIT.md`.
*
* Mapping notes (backend has no columns for these frontend-only fields):
*  - `city` is rendered from `state` — the backend stores state + area only.
*  - `availableFrom`, `serviceCharge`, `totalUnits`, `availableUnits`,
*    `videoUrl`, `furnished`, `toilets`, `savedCount` are NOT persisted
*    server-side; the mapper fills neutral defaults and never invents values.
*  - `inspected` / `lastInspectedAt` come from the backend's computed fields
*    (an inspection with a ready report).
*/
var PROPERTY_STATUSES = [
	"draft",
	"pending",
	"published",
	"reserved",
	"rented",
	"unavailable",
	"archived"
];
/**
* Backend `PropertyPublic` → frontend `Property`.
* Fields the backend does not carry default to neutral values (never invented
* content); `city` is rendered from `state` (no city column exists).
*/
function toProperty(dto) {
	const images = [...dto.images ?? []].sort((a, b) => a.sort_order - b.sort_order).map((img) => img.url);
	return {
		id: dto.id,
		title: dto.title,
		type: dto.property_type,
		bedrooms: dto.bedrooms ?? 0,
		bathrooms: dto.bathrooms ?? 0,
		toilets: 0,
		city: dto.state,
		area: dto.area,
		state: dto.state,
		addressHint: dto.address_line ?? "",
		latitude: dto.latitude ?? void 0,
		longitude: dto.longitude ?? void 0,
		annualRent: dto.rent_amount,
		availableFrom: "",
		status: PROPERTY_STATUSES.includes(dto.status) ? dto.status : "draft",
		inspected: dto.inspected,
		lastInspectedAt: dto.last_inspected_at ?? void 0,
		landlordId: dto.owner_user_id,
		agentId: dto.agent_user_id ?? void 0,
		description: dto.description ?? "",
		amenities: dto.amenities ?? [],
		images,
		furnished: "unfurnished",
		createdAt: dto.created_at,
		savedCount: 0
	};
}
/** Frontend draft/Property → backend create payload. */
function toCreateInput(draft) {
	return {
		title: draft.title,
		description: draft.description,
		property_type: draft.type,
		state: draft.state,
		area: draft.area,
		address_line: draft.addressHint || void 0,
		latitude: draft.latitude,
		longitude: draft.longitude,
		rent_amount: draft.annualRent,
		bedrooms: draft.bedrooms,
		bathrooms: draft.bathrooms,
		amenities: draft.amenities
	};
}
/** GET /api/v1/properties — public list (auth header attached only if signed in). */
function listProperties(options = {}) {
	return api.get("/api/v1/properties", { query: {
		state: options.state,
		area: options.area,
		status: options.status,
		limit: options.limit
	} });
}
/** GET /api/v1/properties?mine=true — listings the caller owns or agents for. */
function listMyProperties() {
	return api.get("/api/v1/properties", { query: { mine: true } });
}
/** GET /api/v1/properties/saved — the caller's saved listings (auth). */
function listSavedProperties() {
	return api.get("/api/v1/properties/saved");
}
/** GET /api/v1/properties/{id} — single listing. */
function getProperty(id) {
	return api.get(`/api/v1/properties/${encodeURIComponent(id)}`);
}
/** POST /api/v1/properties — creates a row with status "draft". */
function createProperty(input) {
	return api.post("/api/v1/properties", input);
}
/** POST /api/v1/properties/{id}/publish — draft → published. */
function publishProperty(id) {
	return api.post(`/api/v1/properties/${encodeURIComponent(id)}/publish`);
}
/** POST /api/v1/properties/{id}/save — idempotent save. */
function saveProperty(id) {
	return api.post(`/api/v1/properties/${encodeURIComponent(id)}/save`);
}
/** DELETE /api/v1/properties/{id}/save — remove from saved. */
function unsaveProperty(id) {
	return api.delete(`/api/v1/properties/${encodeURIComponent(id)}/save`);
}
/** POST /api/v1/properties/{id}/images — link an uploaded object_key. */
function attachPropertyImage(propertyId, input) {
	return api.post(`/api/v1/properties/${encodeURIComponent(propertyId)}/images`, input);
}
/**
* Inspections service — the ONLY module that talks to `/api/v1/inspections/*`.
*
* Contract: `src/api/contracts.ts` (request/list/get/quote.create/respond/pay,
* accept/decline, suggestTime, access.*, complete, report.get are `agreed`;
* quote.withdraw / schedule / start / cancel / rate / refund.start /
* availability.* are NOT — see notes there) and
* `docs/integration/INTEGRATION_AUDIT.md`.
*
* Lifecycle (backend-authoritative):
*   request → quote(awaiting_student) → respond(accept|decline)
*   → pay → awaiting_property_authorization → access(approve|decline|suggest_time)
*   → confirmed → report submit (GET/POST /{id}/report) → report_ready
*/
var INSPECTION_STATUSES = [
	"requested",
	"payment_pending",
	"paid",
	"awaiting_confirmation",
	"awaiting_property_authorization",
	"confirmed",
	"scheduled",
	"in_progress",
	"completed",
	"report_ready",
	"settlement_pending",
	"settled",
	"declined",
	"access_declined",
	"cancelled",
	"no_show",
	"disputed"
];
var QUOTE_STATUSES = [
	"draft",
	"awaiting_student",
	"accepted",
	"declined",
	"superseded",
	"payment_pending",
	"paid",
	"cancelled"
];
function asEnum(value, known, fallback) {
	return known.includes(value) ? value : fallback;
}
/**
* Backend `QuotePublic` → frontend `InspectionQuote`.
* `propertyId`/`inspectorId`/`studentId` are not on the quote payload; pass the
* parent inspection when available so the UI can route without inventing ids.
*/
function toQuote(dto, inspection) {
	return {
		id: dto.id,
		inspectionId: dto.inspection_id,
		propertyId: inspection?.property_id ?? "",
		inspectorId: inspection?.inspector_id ?? "",
		studentId: inspection?.seeker_id ?? "",
		scheduledAt: dto.scheduled_at,
		inspectionFee: dto.inspection_fee,
		transportFee: dto.transport_fee,
		otherFee: dto.other_fee,
		totalPayable: dto.total_payable,
		fanectoShare: dto.fanecto_share,
		inspectorShare: dto.inspector_share,
		note: dto.note ?? void 0,
		status: asEnum(dto.status, QUOTE_STATUSES, "awaiting_student"),
		version: dto.version,
		createdAt: dto.created_at
	};
}
/** Backend `InspectionPublic` → frontend `Inspection` (report fetched separately). */
function toInspection(dto) {
	return {
		id: dto.id,
		propertyId: dto.property_id,
		seekerId: dto.seeker_id,
		inspectorId: dto.inspector_id,
		fee: dto.fee_total,
		status: asEnum(dto.status, INSPECTION_STATUSES, "requested"),
		scheduledAt: dto.scheduled_at ?? void 0,
		paidAt: dto.paid_at ?? void 0,
		chatUnlocked: dto.chat_unlocked,
		reportStatus: asEnum(dto.report_status, [
			"not_submitted",
			"draft",
			"ready"
		], "not_submitted"),
		payoutStatus: asEnum(dto.payout_status, [
			"not_applicable",
			"pending",
			"eligible",
			"processing",
			"paid",
			"failed",
			"on_hold"
		], "not_applicable"),
		propertyAuthorizationStatus: asEnum(dto.property_authorization_status, [
			"not_required",
			"pending",
			"approved",
			"declined",
			"reschedule_suggested"
		], "not_required"),
		refundStatus: dto.refund_status ? asEnum(dto.refund_status, [
			"not_applicable",
			"eligible",
			"initiated",
			"processing",
			"refunded",
			"failed",
			"under_review"
		], "not_applicable") : void 0,
		createdAt: dto.created_at
	};
}
/** POST /api/v1/inspections/requests — seeker requests an inspection. */
function requestInspection(input) {
	return api.post("/api/v1/inspections/requests", input);
}
/** GET /api/v1/inspections/mine — role-scoped list for the caller (auth). */
function listMyInspections() {
	return api.get("/api/v1/inspections/mine");
}
/** GET /api/v1/inspections/{id} — single inspection (viewer-scoped). */
function getInspection(id) {
	return api.get(`/api/v1/inspections/${encodeURIComponent(id)}`);
}
/** POST /api/v1/inspections/quotes — inspector quotes an inspection. */
function createQuote(input) {
	return api.post("/api/v1/inspections/quotes", input);
}
/** POST /api/v1/inspections/quotes/{id}/respond — seeker accepts/declines. */
function respondQuote(quoteId, action) {
	return api.post(`/api/v1/inspections/quotes/${encodeURIComponent(quoteId)}/respond`, { action });
}
/**
* POST /api/v1/inspections/quotes/{id}/pay — server-side capture.
* The backend records a mock capture while PAYMENT_PROVIDER is unset and says
* so in `note`; this function never fabricates a success of its own.
*/
function payQuote(quoteId, idempotencyKey) {
	return api.post(`/api/v1/inspections/quotes/${encodeURIComponent(quoteId)}/pay`, void 0, { query: idempotencyKey ? { idempotency_key: idempotencyKey } : void 0 });
}
/** POST /api/v1/inspections/{id}/access — landlord/agent decision. */
function decideAccess(inspectionId, input) {
	return api.post(`/api/v1/inspections/${encodeURIComponent(inspectionId)}/access`, input);
}
/** POST /api/v1/inspections/{id}/report — submit; completes the inspection. */
function submitReport(inspectionId, body) {
	return api.post(`/api/v1/inspections/${encodeURIComponent(inspectionId)}/report`, { body });
}
/**
* Messaging service — the ONLY module that talks to `/api/v1/messages/*`.
*
* Contract: `src/api/contracts.ts` (conversations.list, messages.history,
* messages.send are `agreed`; conversations.create/markRead and
* messages.unreadCount are NOT — see notes there).
*
* Chat gating is server-enforced: inspection chat unlocks after quote payment,
* roommate chat after the connection is accepted. The backend returns 403 when
* the gate is not met — surface that, never bypass it.
*/
var CONTEXTS = [
	"rental",
	"inspection",
	"roommate",
	"agreement"
];
var CONTEXT_LABELS = {
	rental: "Rental chat",
	inspection: "Inspection chat",
	roommate: "Roommate chat",
	agreement: "Agreement chat"
};
/**
* Backend `ConversationOut` → frontend `Conversation`.
* The backend has no title column — the label is derived from the conversation
* `context` (a real server field), never invented per-thread content.
* `updatedAt` falls back to `created_at` (no last-message timestamp exists).
*/
function toConversation(dto) {
	const context = CONTEXTS.includes(dto.context) ? dto.context : "rental";
	return {
		id: dto.id,
		context,
		title: CONTEXT_LABELS[dto.context] ?? "Conversation",
		participantIds: dto.participant_ids ?? [],
		propertyId: dto.property_id ?? void 0,
		inspectionId: dto.inspection_id ?? void 0,
		roommateListingId: dto.roommate_listing_id ?? void 0,
		circumventionWarnings: 0,
		restricted: dto.restricted,
		updatedAt: dto.created_at
	};
}
/** Backend `MessageOut` → frontend `ChatMessage`. */
function toMessage(dto) {
	const kind = dto.kind === "quote" || dto.kind === "system" ? dto.kind : "text";
	return {
		id: dto.id,
		conversationId: dto.conversation_id,
		senderId: dto.sender_id,
		body: dto.body,
		createdAt: dto.created_at,
		kind,
		status: "sent"
	};
}
/** GET /api/v1/messages/conversations — the caller's conversations (auth). */
function listConversations() {
	return api.get("/api/v1/messages/conversations");
}
/** GET /api/v1/messages/conversations/{id} — message history (participant only). */
function listMessages(conversationId) {
	return api.get(`/api/v1/messages/conversations/${encodeURIComponent(conversationId)}`);
}
/** POST /api/v1/messages/conversations/{id} — send one message (gate enforced). */
function sendMessage(conversationId, body) {
	return api.post(`/api/v1/messages/conversations/${encodeURIComponent(conversationId)}`, { body });
}
/**
* Roommates service — the ONLY module that talks to `/api/v1/roommates/*`.
*
* Contract: `src/api/contracts.ts` (roommates.list/create/connect/
* connection.pay/accept/decline are `agreed`; roommates.update/setStatus are
* NOT — see notes there).
*
* The ₦3,000 connection fee is charged inline by the connect endpoint
* (server-verified); `ROOMMATE_CONNECTION_FEE` is display-only.
*/
function parseAmenities(raw) {
	if (!raw) return [];
	try {
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
	} catch {
		return [];
	}
}
var LISTING_STATUSES = [
	"draft",
	"active",
	"paused",
	"closed"
];
/**
* Backend `ListingOut` → frontend `RoommateListing`.
* school / campus have no backend column (neutral empty string); `lookingFor`
* maps from the stored `gender_preference`; the creator's `display_name` is
* resolved server-side.
*/
function toRoommateListing(dto) {
	const preference = dto.gender_preference;
	return {
		id: dto.id,
		creatorId: dto.creator_id,
		displayName: dto.display_name ?? "",
		title: dto.title,
		school: "",
		campus: "",
		location: dto.location,
		preferredArea: dto.location,
		budget: dto.contribution_ngn,
		moveIn: dto.move_in_date ?? "",
		roommatesWanted: dto.roommates_wanted,
		amenities: parseAmenities(dto.amenities_json),
		bio: dto.description ?? "",
		images: [],
		lookingFor: preference === "male" || preference === "female" || preference === "any" ? preference : void 0,
		status: LISTING_STATUSES.includes(dto.status) ? dto.status : "active",
		createdAt: dto.created_at
	};
}
/** Backend `ConnectionOut` → frontend `RoommateConnection` (fee is display-only). */
function toRoommateConnection(dto) {
	return {
		id: dto.id,
		listingId: dto.listing_id,
		seekerId: dto.seeker_id,
		creatorId: dto.creator_id,
		fee: 0,
		paid: dto.paid,
		chatUnlocked: dto.chat_unlocked,
		status: dto.status === "accepted" || dto.status === "declined" || dto.status === "pending" ? dto.status : "pending",
		createdAt: dto.created_at
	};
}
/** GET /api/v1/roommates/listings — public active listings. */
function listListings() {
	return api.get("/api/v1/roommates/listings");
}
/** POST /api/v1/roommates/listings — seeker creates a listing. */
function createListing(input) {
	return api.post("/api/v1/roommates/listings", input);
}
/**
* POST /api/v1/roommates/listings/{id}/connect — requests a connection.
* Charges the ₦3,000 fee server-side before creating the connection.
*/
function connectToListing(listingId) {
	return api.post(`/api/v1/roommates/listings/${encodeURIComponent(listingId)}/connect`);
}
/**
* GET /api/v1/roommates/connections — connections where the caller is seeker
* or listing owner (own rows only; added to close the "who wants to connect
* with me" read gap — decide already existed).
*/
function listMyConnections() {
	return api.get("/api/v1/roommates/connections");
}
/** POST /api/v1/roommates/connections/{id}/decide — creator accepts/declines. */
function decideConnection(connectionId, accept) {
	return api.post(`/api/v1/roommates/connections/${encodeURIComponent(connectionId)}/decide`, { accept });
}
/**
* Payments service — the ONLY module that talks to `/api/v1/payments/*`.
*
* Contract: `src/api/contracts.ts` (payments.request.create/rent.pay/
* request.pay/history are `agreed`; payouts.* are NOT — see notes there).
*
* The backend is authoritative for money: every amount here is read from the
* server; nothing is computed client-side to claim a payment happened.
*/
var REQUEST_STATUSES = [
	"awaiting_payment",
	"paid",
	"cancelled",
	"expired"
];
var PAYMENT_STATUSES = [
	"initiated",
	"pending",
	"captured",
	"settled",
	"failed",
	"refunded",
	"expired",
	"cancelled"
];
/** Backend `RentRequestOut` → frontend `PaymentRequest`. */
function toPaymentRequest(dto) {
	return {
		id: dto.id,
		propertyId: dto.property_id,
		fromUserId: dto.from_user_id,
		toUserId: dto.to_user_id,
		periodStart: dto.period_start,
		periodEnd: dto.period_end,
		annualRent: dto.annual_rent,
		fanectoFee: dto.fanecto_fee,
		totalPayable: dto.total_payable,
		notes: dto.notes ?? void 0,
		dueDate: dto.due_date,
		status: REQUEST_STATUSES.includes(dto.status) ? dto.status : "awaiting_payment",
		createdAt: dto.created_at,
		paidAt: dto.paid_at ?? void 0,
		paymentId: dto.payment_id ?? void 0
	};
}
/**
* Backend `PaymentOut` → the frontend's Payment union.
* Fields the backend does not carry (landlordId, agentId, gross rent split for
* rentals) fall back to neutral values — the union's discriminating `kind` and
* every money/status field still come from the server.
*/
function toPayment(dto) {
	const status = PAYMENT_STATUSES.includes(dto.status) ? dto.status : "initiated";
	const reference = dto.provider_reference ?? dto.id;
	if (dto.kind === "inspection") return {
		id: dto.id,
		kind: "inspection",
		inspectionId: dto.inspection_id ?? "",
		payerId: dto.payer_id,
		inspectorId: "",
		amount: dto.amount,
		fanectoShare: dto.fanecto_fee,
		inspectorShare: dto.inspector_share,
		status,
		createdAt: dto.created_at,
		reference
	};
	if (dto.kind === "roommate") return {
		id: dto.id,
		kind: "roommate",
		connectionId: dto.roommate_connection_id ?? "",
		payerId: dto.payer_id,
		amount: dto.amount,
		status,
		createdAt: dto.created_at,
		reference
	};
	return {
		id: dto.id,
		kind: "rental",
		propertyId: dto.property_id ?? "",
		payerId: dto.payer_id,
		landlordId: "",
		grossRent: dto.amount - dto.fanecto_fee,
		fanectoFee: dto.fanecto_fee,
		status,
		createdAt: dto.created_at,
		reference
	};
}
/** GET /api/v1/payments/rent-requests — rent requests involving the caller (auth). */
function listRentRequests() {
	return api.get("/api/v1/payments/rent-requests");
}
/** POST /api/v1/payments/rent-requests — landlord/agent requests rent. */
function createRentRequest(input) {
	return api.post("/api/v1/payments/rent-requests", input);
}
/** POST /api/v1/payments/rent-requests/{id}/pay — seeker pays (server-verified). */
function payRentRequest(requestId) {
	return api.post(`/api/v1/payments/rent-requests/${encodeURIComponent(requestId)}/pay`);
}
/** GET /api/v1/payments/history — the caller's payment rows (auth). */
function listPaymentHistory() {
	return api.get("/api/v1/payments/history");
}
/**
* Notifications service — the ONLY module that talks to `/api/v1/notifications/*`.
*
* Contract: `src/api/contracts.ts` (notifications.list and notifications.markRead
* are `agreed`).
*
* The backend never returns a `recipient_id` on purpose — notifications are
* only ever listed for the authenticated caller, so the mapper takes the
* session user id for display-only attribution.
*/
/** Backend `NotificationOut` → frontend `AppNotification`. */
function toAppNotification(dto, recipientId) {
	return {
		id: dto.id,
		recipientId,
		type: dto.kind,
		title: dto.title,
		body: dto.body,
		href: dto.link ?? void 0,
		read: dto.read,
		createdAt: dto.created_at
	};
}
/** GET /api/v1/notifications — the caller's notifications, newest first (auth). */
function listNotifications() {
	return api.get("/api/v1/notifications");
}
/** POST /api/v1/notifications/read-all — mark every notification read. */
function markAllNotificationsRead() {
	return api.post("/api/v1/notifications/read-all");
}
/**
* Support service — the ONLY module that talks to `/api/v1/support/*`.
*
* Contract: `src/api/contracts.ts` (support.ticket.create and
* support.ticket.list are `agreed`; own tickets only — there are no
* detail/replies/status-transition endpoints).
*/
var TICKET_STATUSES = [
	"submitted",
	"in_review",
	"resolved"
];
/** Backend `TicketOut` → frontend `SupportTicket`. */
function toSupportTicket(dto) {
	return {
		id: dto.id,
		userId: dto.user_id,
		category: dto.category,
		subject: dto.subject,
		description: dto.description,
		relatedRef: dto.related_ref ?? void 0,
		status: TICKET_STATUSES.includes(dto.status) ? dto.status : "submitted",
		createdAt: dto.created_at
	};
}
/** POST /api/v1/support/tickets — create a ticket for the caller (auth). */
function createTicket(input) {
	return api.post("/api/v1/support/tickets", input);
}
/** GET /api/v1/support/tickets — the caller's own tickets, newest first (auth). */
function listTickets() {
	return api.get("/api/v1/support/tickets");
}
/**
* Admin service — the ONLY module that talks to `/api/v1/admin/*`.
*
* Contract: `src/api/contracts.ts` (admin.users.list / suspend / unsuspend /
* verification.set / inspector.activate are `agreed`; reports.resolve,
* reviews.hide, auditLogs, payouts.advance are NOT — see notes there).
*
* Every response is the backend's `UserPublic`, mapped through the shared
* `toFanectoUser` so admin views see exactly what the server stores.
*/
/** GET /api/v1/admin/users — full user list, newest first (admin only). */
function listUsers() {
	return api.get("/api/v1/admin/users").then((rows) => rows.map(toFanectoUser));
}
/** POST /api/v1/admin/users/{id}/status — active | suspended | restricted. */
function setUserStatus(userId, status, reason) {
	return api.post(`/api/v1/admin/users/${encodeURIComponent(userId)}/status`, {
		status,
		...reason ? { reason } : {}
	}).then(toFanectoUser);
}
/** POST /api/v1/admin/users/{id}/verification — set verification_status. */
function setVerificationStatus(userId, verification_status) {
	return api.post(`/api/v1/admin/users/${encodeURIComponent(userId)}/verification`, { verification_status }).then(toFanectoUser);
}
/**
* Uploads service — presigned file upload pipeline.
*
* Contract: `src/api/contracts.ts` (uploads.propertyImage / profileImage /
* identityDocument / inspectionPhoto are `agreed` — one shared pipeline):
*
*   1. POST /api/v1/uploads/presign  → slot {object_key, upload_url, headers}
*   2. PUT  bytes to upload_url      → local backend (authenticated) or R2
*   3. link the object_key where the product needs it (e.g.
*      POST /properties/{id}/images), or read it back via GET /files/{key}
*
* The backend stores files locally until R2 credentials are configured (the
* presign response says so in `note`); this module never pretends otherwise.
*/
/** POST /api/v1/uploads/presign — reserve an upload slot (auth). */
function presignUpload(input) {
	return api.post("/api/v1/uploads/presign", {
		purpose: input.purpose,
		content_type: input.content_type ?? "image/jpeg",
		max_bytes: input.max_bytes ?? 5e6
	});
}
/**
* Full pipeline: presign → PUT bytes → result.
* The bearer token is attached only for the local backend endpoint; an
* external presigned URL gets exactly the headers the backend signed.
*/
async function uploadFile(file, purpose, opts = {}) {
	const slot = await presignUpload({
		purpose,
		content_type: file.type || "application/octet-stream",
		max_bytes: opts.maxBytes ?? Math.max(file.size, 1)
	});
	await upload({
		url: slot.upload_url,
		method: "PUT",
		bytes: file,
		headers: slot.headers,
		auth: slot.provider === "local"
	});
	return {
		object_key: slot.object_key,
		public_url: slot.public_url ?? (purpose === "property_image" || purpose === "avatar" ? `${apiBaseUrl()}/api/v1/files/${slot.object_key}` : null),
		provider: slot.provider
	};
}
var TERMINAL = [
	"cancelled",
	"declined",
	"access_declined",
	"completed",
	"report_ready",
	"settled",
	"settlement_pending",
	"no_show",
	"disputed"
];
function canCreateQuote(inspection) {
	if (inspection.paidAt) return {
		ok: false,
		reason: "This inspection can't take a new payment request."
	};
	if (TERMINAL.includes(inspection.status) || inspection.status === "in_progress") return {
		ok: false,
		reason: "This inspection can't take a new payment request."
	};
	if (inspection.status !== "requested" && inspection.status !== "payment_pending") {
		if (inspection.status !== "awaiting_confirmation") return {
			ok: false,
			reason: "This inspection can't take a new payment request."
		};
	}
	return { ok: true };
}
function canPayQuote(quote, inspection, latestAcceptedQuote, hasCapturedPayment) {
	if (quote.status !== "accepted") return {
		ok: false,
		reason: "Accept the quote before paying."
	};
	if (!latestAcceptedQuote || latestAcceptedQuote.id !== quote.id) return {
		ok: false,
		reason: "This request was replaced. Open the latest one."
	};
	if (TERMINAL.includes(inspection.status) || inspection.status === "cancelled") return {
		ok: false,
		reason: "This inspection is no longer payable."
	};
	if (hasCapturedPayment) return {
		ok: false,
		reason: "Already paid for this inspection."
	};
	return { ok: true };
}
function canDecideAccess(inspection, actor, property, hasCapturedPayment) {
	if (!property) return {
		ok: false,
		reason: "Property not found."
	};
	if (inspection.status !== "awaiting_property_authorization") return {
		ok: false,
		reason: "Access decision isn't needed for this inspection."
	};
	const auth = inspection.propertyAuthorizationStatus;
	if (auth !== "pending" && auth !== "reschedule_suggested") return {
		ok: false,
		reason: "Access has already been decided."
	};
	if (!hasCapturedPayment) return {
		ok: false,
		reason: "Payment must be captured before access can be approved."
	};
	if (!(actor.id === property.landlordId || property.agentId != null && actor.id === property.agentId)) return {
		ok: false,
		reason: "Only the landlord or authorised agent can decide access."
	};
	return { ok: true };
}
function canSubmitReport(inspection, actorId) {
	if (inspection.inspectorId !== actorId) return {
		ok: false,
		reason: "Only the assigned inspector can submit this report."
	};
	if (inspection.reportStatus === "ready") return {
		ok: false,
		reason: "Report already submitted."
	};
	if (TERMINAL.includes(inspection.status) && inspection.status !== "completed") {
		if (inspection.status === "cancelled" || inspection.status === "access_declined") return {
			ok: false,
			reason: "Can't submit a report for a cancelled visit."
		};
	}
	const accessOk = inspection.propertyAuthorizationStatus === "approved";
	if (!(inspection.status === "in_progress" || (inspection.status === "confirmed" || inspection.status === "scheduled") && accessOk)) return {
		ok: false,
		reason: "Inspection isn't ready for report submission."
	};
	return { ok: true };
}
/**
* Provisional quote validation constants — product has not locked these.
* Change in one place only.
*/
var MIN_INSPECTION_FEE = 1e3;
var ACTIVE_SLOT_STATUSES = [
	"awaiting_property_authorization",
	"confirmed",
	"scheduled",
	"in_progress"
];
function getRoommateConnectionForUser(listingId, seekerId, connections) {
	return [...connections].filter((c) => c.listingId === listingId && c.seekerId === seekerId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}
function canAccessRoommateChat(connection) {
	return Boolean(connection && connection.paid && connection.status !== "declined" && connection.chatUnlocked);
}
function hasActiveRoommateReservation(listingId, connections) {
	return connections.some((c) => c.listingId === listingId && c.paid && (c.status === "pending" || c.status === "accepted"));
}
function isRoommateListingAvailableForConnection(listing, connections) {
	if (listing.status !== "active") return false;
	if (connections.filter((c) => c.listingId === listing.id && c.paid && c.status === "accepted").length >= listing.roommatesWanted) return false;
	return !connections.some((c) => c.listingId === listing.id && c.paid && c.status === "pending");
}
function getActiveRoommateConnection(listingId, seekerId, connections) {
	return getRoommateConnectionForUser(listingId, seekerId, connections);
}
function idleLoader() {
	return {
		loading: false,
		loaded: false,
		error: null
	};
}
function idleLoaders() {
	return {
		properties: idleLoader(),
		saved: idleLoader(),
		myProperties: idleLoader(),
		inspections: idleLoader(),
		conversations: idleLoader(),
		messages: idleLoader(),
		notifications: idleLoader(),
		roommates: idleLoader(),
		connections: idleLoader(),
		rentRequests: idleLoader(),
		payments: idleLoader(),
		tickets: idleLoader(),
		users: idleLoader()
	};
}
/** Union merge: server rows (authoritative for their ids) first, then leftovers. */
function mergeServerRows(existing, incoming) {
	const incomingIds = new Set(incoming.map((row) => row.id));
	const leftovers = existing.filter((row) => !incomingIds.has(row.id));
	return [...incoming, ...leftovers];
}
/** User-safe failure copy for store actions (ApiError messages are already safe). */
function apiErrorText(err, fallback = "Request failed.") {
	if (isApiError(err)) return err.message;
	if (err instanceof Error && err.message) return err.message;
	return fallback;
}
/**
* Shared loader runner: marks `loaders[key]`, awaits `load` (which merges the
* server rows into its collection), then records loaded/error. Never throws —
* failures land in `loaders[key].error` as user-safe copy. A load already in
* flight is not restarted unless `force` is set.
*/
async function runLoader(set, get, key, opts, load) {
	const current = get().loaders[key];
	if (current.loading) return;
	if (current.loaded && !opts?.force) return;
	set((s) => ({ loaders: {
		...s.loaders,
		[key]: {
			loading: true,
			loaded: current.loaded,
			error: null
		}
	} }));
	try {
		await load();
		set((s) => ({ loaders: {
			...s.loaders,
			[key]: {
				loading: false,
				loaded: true,
				error: null
			}
		} }));
	} catch (err) {
		set((s) => ({ loaders: {
			...s.loaders,
			[key]: {
				loading: false,
				loaded: current.loaded,
				error: apiErrorText(err)
			}
		} }));
	}
}
/**
* Client-only flags that live on `User` but are not in the backend's
* `UserPublic`. When a server row refreshes the same user these must survive,
* otherwise every refresh would reset dismissals and tour state.
*/
function pickLocalFlags(u) {
	return {
		...u.onboardingGuideDismissed !== void 0 && { onboardingGuideDismissed: u.onboardingGuideDismissed },
		...u.welcomeSeen !== void 0 && { welcomeSeen: u.welcomeSeen },
		...u.tourCompleted !== void 0 && { tourCompleted: u.tourCompleted },
		...u.onboardingCardDismissed !== void 0 && { onboardingCardDismissed: u.onboardingCardDismissed },
		...u.identitySubmittedAt !== void 0 && { identitySubmittedAt: u.identitySubmittedAt },
		...u.identityDocumentLabel !== void 0 && { identityDocumentLabel: u.identityDocumentLabel },
		...u.identityReviewNote !== void 0 && { identityReviewNote: u.identityReviewNote },
		...u.availability !== void 0 && { availability: u.availability },
		...u.notificationPreferences !== void 0 && { notificationPreferences: u.notificationPreferences },
		...u.payoutAccountId !== void 0 && { payoutAccountId: u.payoutAccountId }
	};
}
function nid(prefix) {
	return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
function now() {
	return (/* @__PURE__ */ new Date()).toISOString();
}
/**
* Application state as it starts: EMPTY collections.
*
* Phase 3 of backend preparation removed every seeded record (users, listings,
* inspections, payments, chats, reviews, notifications, reports, tenancies,
* payouts…). There is no demo data behind a flag — the real records will come
* from FastAPI once a contract is agreed (see docs/api-contracts/README.md).
*
* The collection KEYS stay exactly as they were so the reducers, selectors,
* tests and UI remain untouched; they simply start with nothing to show, which
* is what drives the honest empty states.
*
* Only genuinely client-local state survives: session id, saved-listing ids,
* dismissed prompts, the in-progress listing draft and availability edits.
*/
var seed = () => ({
	users: [],
	properties: [],
	inspections: [],
	payments: [],
	roommateListings: [],
	roommateConnections: [],
	agreements: [],
	authorizations: [],
	conversations: [],
	messages: [],
	reviews: [],
	reviewPrompts: [],
	notifications: [],
	reports: [],
	suspensions: [],
	auditLogs: [],
	verifications: [],
	sessionUserId: null,
	savedIds: [],
	dismissedPrompts: [],
	listingDraft: null,
	availabilityChanges: [],
	paymentRequests: [],
	supportTickets: [],
	tenancies: [],
	payoutAccounts: [],
	payoutConsents: [],
	inspectionQuotes: [],
	inspectionRefunds: [],
	payouts: [],
	rentObligations: [],
	loaders: idleLoaders()
});
var useFanecto = createWithEqualityFn()(persist((set, get) => ({
	...seed(),
	currentUser: () => get().users.find((u) => u.id === get().sessionUserId) ?? null,
	signIn: (userId) => set({ sessionUserId: userId }),
	setSessionUser: (user) => set((s) => ({
		users: s.users.some((u) => u.id === user.id) ? s.users.map((u) => u.id === user.id ? {
			...u,
			...user
		} : u) : [...s.users, user],
		sessionUserId: user.id
	})),
	loadProperties: (opts) => runLoader(set, get, "properties", opts, async () => {
		const rows = (await listProperties()).map(toProperty);
		set((s) => ({ properties: mergeServerRows(s.properties, rows) }));
	}),
	loadSaved: (opts) => runLoader(set, get, "saved", opts, async () => {
		const rows = (await listSavedProperties()).map(toProperty);
		set((s) => ({
			properties: mergeServerRows(s.properties, rows),
			savedIds: rows.map((r) => r.id)
		}));
	}),
	loadMyProperties: (opts) => runLoader(set, get, "myProperties", opts, async () => {
		const rows = (await listMyProperties()).map(toProperty);
		set((s) => ({ properties: mergeServerRows(s.properties, rows) }));
	}),
	loadInspections: (opts) => runLoader(set, get, "inspections", opts, async () => {
		const dtos = await listMyInspections();
		const rows = dtos.map(toInspection);
		const quotes = dtos.flatMap((dto) => dto.latest_quote ? [toQuote(dto.latest_quote, dto)] : []);
		set((s) => ({
			inspections: mergeServerRows(s.inspections, rows),
			inspectionQuotes: mergeServerRows(s.inspectionQuotes, quotes)
		}));
	}),
	loadConversations: (opts) => runLoader(set, get, "conversations", opts, async () => {
		const rows = (await listConversations()).map(toConversation);
		set((s) => ({ conversations: mergeServerRows(s.conversations, rows) }));
	}),
	loadMessages: (conversationId, opts) => runLoader(set, get, "messages", opts, async () => {
		const rows = (await listMessages(conversationId)).map(toMessage);
		set((s) => ({ messages: mergeServerRows(s.messages, rows) }));
	}),
	loadNotifications: (opts) => runLoader(set, get, "notifications", opts, async () => {
		const recipientId = get().sessionUserId ?? "";
		const rows = (await listNotifications()).map((dto) => toAppNotification(dto, recipientId));
		set((s) => ({ notifications: mergeServerRows(s.notifications, rows) }));
	}),
	loadRoommates: (opts) => runLoader(set, get, "roommates", opts, async () => {
		const rows = (await listListings()).map(toRoommateListing);
		set((s) => ({ roommateListings: mergeServerRows(s.roommateListings, rows) }));
	}),
	loadConnections: (opts) => runLoader(set, get, "connections", opts, async () => {
		const rows = (await listMyConnections()).map(toRoommateConnection);
		set((s) => ({ roommateConnections: mergeServerRows(s.roommateConnections, rows) }));
	}),
	loadRentRequests: (opts) => runLoader(set, get, "rentRequests", opts, async () => {
		const rows = (await listRentRequests()).map(toPaymentRequest);
		set((s) => ({ paymentRequests: mergeServerRows(s.paymentRequests, rows) }));
	}),
	loadPayments: (opts) => runLoader(set, get, "payments", opts, async () => {
		const rows = (await listPaymentHistory()).map(toPayment);
		set((s) => ({ payments: mergeServerRows(s.payments, rows) }));
	}),
	loadTickets: (opts) => runLoader(set, get, "tickets", opts, async () => {
		const rows = (await listTickets()).map(toSupportTicket);
		set((s) => ({ supportTickets: mergeServerRows(s.supportTickets, rows) }));
	}),
	loadUsers: (opts) => runLoader(set, get, "users", opts, async () => {
		const rows = await listUsers();
		set((s) => {
			const byId = new Map(s.users.map((u) => [u.id, u]));
			const incomingIds = new Set(rows.map((r) => r.id));
			const merged = rows.map((r) => {
				const local = byId.get(r.id);
				return local ? {
					...r,
					...pickLocalFlags(local)
				} : r;
			});
			const leftovers = s.users.filter((u) => !incomingIds.has(u.id));
			return { users: [...merged, ...leftovers] };
		});
	}),
	signOut: () => {
		clearAccessToken();
		set({ sessionUserId: null });
	},
	submitIdentityVerification: async (documentLabel) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const label = documentLabel.trim();
		if (!label) return {
			ok: false,
			error: "Select or name a document first."
		};
		try {
			const updated = await submitIdentityVerification(label);
			set((st) => ({
				users: st.users.map((u) => u.id === user.id ? {
					...updated,
					...pickLocalFlags(u),
					identitySubmittedAt: now(),
					identityDocumentLabel: label
				} : u),
				verifications: st.verifications.some((v) => v.userId === user.id) ? st.verifications.map((v) => v.userId === user.id ? {
					...v,
					status: updated.verificationStatus,
					submittedAt: now(),
					hasIdOnFile: true,
					phoneOnFile: true,
					reason: void 0
				} : v) : [{
					id: nid("ver"),
					userId: user.id,
					status: updated.verificationStatus,
					submittedAt: now(),
					hasIdOnFile: true,
					phoneOnFile: true
				}, ...st.verifications]
			}));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Identity verification could not be submitted.")
			};
		}
	},
	markWelcomeSeen: () => {
		const id = get().sessionUserId;
		if (!id) return;
		set((st) => ({ users: st.users.map((u) => u.id === id ? {
			...u,
			welcomeSeen: true
		} : u) }));
	},
	markTourCompleted: () => {
		const id = get().sessionUserId;
		if (!id) return;
		set((st) => ({ users: st.users.map((u) => u.id === id ? {
			...u,
			tourCompleted: true
		} : u) }));
	},
	dismissOnboardingCard: () => {
		const id = get().sessionUserId;
		if (!id) return;
		set((st) => ({ users: st.users.map((u) => u.id === id ? {
			...u,
			onboardingCardDismissed: true
		} : u) }));
	},
	updateCurrentUser: async (patch) => {
		const id = get().sessionUserId;
		if (!id) return {
			ok: false,
			error: "Not signed in."
		};
		const SERVER_FIELDS = [
			"firstName",
			"lastName",
			"phone",
			"displayName"
		];
		const serverPatch = {};
		const localPatch = {};
		const unsupported = [];
		for (const [key, value] of Object.entries(patch)) if (SERVER_FIELDS.includes(key)) serverPatch[key] = value;
		else {
			localPatch[key] = value;
			unsupported.push(key);
		}
		let serverUser = null;
		if (Object.keys(serverPatch).length > 0) try {
			serverUser = await updateMe({
				...serverPatch.firstName !== void 0 && { firstName: serverPatch.firstName },
				...serverPatch.lastName !== void 0 && { lastName: serverPatch.lastName },
				...serverPatch.phone !== void 0 && { phone: serverPatch.phone },
				...serverPatch.displayName !== void 0 && { displayName: serverPatch.displayName }
			});
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not save your profile.")
			};
		}
		set((st) => ({ users: st.users.map((u) => {
			if (u.id !== id) return u;
			const next = serverUser ? {
				...u,
				...serverUser,
				...pickLocalFlags(u)
			} : { ...u };
			Object.assign(next, localPatch);
			if (next.firstName || next.lastName) next.displayName = `${next.firstName} ${next.lastName}`.trim();
			if ("feeRangeMin" in patch && patch.feeRangeMin === void 0) delete next.feeRangeMin;
			if ("feeRangeMax" in patch && patch.feeRangeMax === void 0) delete next.feeRangeMax;
			return next;
		}) }));
		return {
			ok: true,
			unsupported
		};
	},
	uploadAvatar: async (file) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		try {
			const updated = await updateMe({ avatarObjectKey: (await uploadFile(file, "avatar", { maxBytes: 8e6 })).object_key });
			set((st) => ({ users: st.users.map((u) => u.id === user.id ? {
				...updated,
				...pickLocalFlags(u)
			} : u) }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Photo upload failed.")
			};
		}
	},
	uploadPropertyImage: async (file) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Sign in first."
		};
		if (user.role !== "landlord" && user.role !== "agent" && user.role !== "admin") return {
			ok: false,
			error: "Only landlords and agents can upload listing photos."
		};
		if (!file.type.startsWith("image/")) return {
			ok: false,
			error: "Choose an image file (JPEG, PNG or WebP)."
		};
		if (file.size > 8e6) return {
			ok: false,
			error: `${file.name} is larger than 8 MB.`
		};
		try {
			const uploaded = await uploadFile(file, "property_image", { maxBytes: 8e6 });
			return {
				ok: true,
				key: uploaded.object_key,
				url: uploaded.public_url ?? ""
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Photo upload failed.")
			};
		}
	},
	saveInspectorAvailability: async (_patch) => {
		return {
			ok: false,
			error: "Saving inspector availability is not supported by the backend yet."
		};
	},
	setInspectorAvailabilityStatus: async (_status) => {
		return {
			ok: false,
			error: "Changing inspector availability status is not supported by the backend yet."
		};
	},
	submitSupportTicket: async (input) => {
		if (!get().currentUser()) return {
			ok: false,
			error: "Not signed in."
		};
		if (!input.subject.trim() || !input.description.trim()) return {
			ok: false,
			error: "Subject and description are required."
		};
		try {
			const row = toSupportTicket(await createTicket({
				category: input.category,
				subject: input.subject.trim(),
				description: input.description.trim(),
				...input.relatedRef?.trim() ? { related_ref: input.relatedRef.trim() } : {}
			}));
			set((st) => ({ supportTickets: mergeServerRows(st.supportTickets, [row]) }));
			return {
				ok: true,
				id: row.id
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not submit the ticket.")
			};
		}
	},
	savePayoutAccount: async (_input) => {
		return {
			ok: false,
			error: "Saving payout details is not supported by the backend yet."
		};
	},
	dismissOnboardingGuide: () => {
		const id = get().sessionUserId;
		if (!id) return;
		set((st) => ({ users: st.users.map((u) => u.id === id ? {
			...u,
			onboardingGuideDismissed: true,
			onboardingCardDismissed: true
		} : u) }));
	},
	createInspectionQuote: async (input) => {
		const user = get().currentUser();
		if (!user || user.role !== "inspector") return {
			ok: false,
			error: "Inspectors only."
		};
		const ins = get().inspections.find((i) => i.id === input.inspectionId);
		if (!ins || ins.inspectorId !== user.id) return {
			ok: false,
			error: "Inspection not found."
		};
		const createGuard = canCreateQuote(ins);
		if (!createGuard.ok) return {
			ok: false,
			error: createGuard.reason
		};
		const inspectionFee = Number(input.inspectionFee);
		if (!Number.isFinite(inspectionFee) || !Number.isInteger(inspectionFee) || inspectionFee < 1e3) return {
			ok: false,
			error: `Inspection fee must be a whole number of at least ₦${MIN_INSPECTION_FEE.toLocaleString("en-NG")}.`
		};
		if (inspectionFee > 1e6) return {
			ok: false,
			error: "Inspection fee exceeds the allowed maximum."
		};
		const transportFee = Number(input.transportFee ?? 0);
		if (!Number.isFinite(transportFee) || !Number.isInteger(transportFee) || transportFee < 0) return {
			ok: false,
			error: "Transport fee must be a whole number of ₦0 or more."
		};
		if (transportFee > 1e6) return {
			ok: false,
			error: "Transport fee exceeds the allowed maximum."
		};
		const otherFee = Number(input.otherFee ?? 0);
		if (!Number.isFinite(otherFee) || !Number.isInteger(otherFee) || otherFee < 0) return {
			ok: false,
			error: "Other charge must be a whole number of ₦0 or more."
		};
		if (otherFee > 1e6) return {
			ok: false,
			error: "Other charge exceeds the allowed maximum."
		};
		if (otherFee > 0) {
			const label = (input.otherLabel ?? "").trim();
			if (label.length < 2 || label.length > 40) return {
				ok: false,
				error: "Other charge needs a label between 2 and 40 characters."
			};
		}
		if (input.note && input.note.length > 200) return {
			ok: false,
			error: "Note must be 200 characters or fewer."
		};
		if (!input.scheduledAt) return {
			ok: false,
			error: "Appointment date/time is required."
		};
		const when = new Date(input.scheduledAt);
		if (Number.isNaN(when.getTime())) return {
			ok: false,
			error: "Appointment date/time is invalid."
		};
		if (when.getTime() < Date.now() + 72e5) return {
			ok: false,
			error: `Appointment must be at least 2 hours from now.`
		};
		const overlapMs = 72e5;
		if (get().inspections.find((i) => {
			if (i.inspectorId !== user.id || i.id === ins.id) return false;
			if (!ACTIVE_SLOT_STATUSES.includes(i.status)) return false;
			if (!i.scheduledAt) return false;
			const other = new Date(i.scheduledAt).getTime();
			return Math.abs(other - when.getTime()) < overlapMs;
		})) return {
			ok: false,
			error: "That time isn't available. Pick another slot."
		};
		const fees = computeInspectionFees({
			inspectionFee,
			transportFee,
			otherFee,
			otherLabel: input.otherLabel
		});
		const convId = input.conversationId ?? get().conversations.find((cv) => cv.inspectionId === ins.id)?.id;
		try {
			const enriched = {
				...toQuote(await createQuote({
					inspection_id: input.inspectionId,
					scheduled_at: input.scheduledAt,
					inspection_fee: fees.inspectionFee,
					transport_fee: fees.transportFee || void 0,
					other_fee: fees.otherFee || void 0,
					other_label: fees.otherLabel,
					note: input.note
				})),
				propertyId: ins.propertyId,
				inspectorId: ins.inspectorId,
				studentId: ins.seekerId,
				conversationId: convId
			};
			set((st) => ({ inspectionQuotes: mergeServerRows(st.inspectionQuotes, [enriched]) }));
			set((st) => ({ inspectionQuotes: st.inspectionQuotes.map((q) => q.id !== enriched.id && q.inspectionId === enriched.inspectionId && [
				"awaiting_student",
				"accepted",
				"payment_pending"
			].includes(q.status) ? {
				...q,
				status: "superseded",
				supersededBy: enriched.id
			} : q) }));
			try {
				const row = toInspection(await getInspection(input.inspectionId));
				set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
			} catch {}
			return {
				ok: true,
				id: enriched.id
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not send the payment request.")
			};
		}
	},
	respondInspectionQuote: async (quoteId, action) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const q = get().inspectionQuotes.find((x) => x.id === quoteId);
		if (!q) return {
			ok: false,
			error: "Quote not found."
		};
		if (q.status === "superseded") return {
			ok: false,
			error: "This request was replaced. Open the latest one."
		};
		if (q.status !== "awaiting_student") return {
			ok: false,
			error: "Quote not available."
		};
		if (q.studentId !== user.id) return {
			ok: false,
			error: "Not your quote."
		};
		if (q.expiresAt && new Date(q.expiresAt).getTime() < Date.now()) return {
			ok: false,
			error: "This quote has expired. Ask the inspector for a new one."
		};
		const ins = get().inspections.find((i) => i.id === q.inspectionId);
		if (!ins) return {
			ok: false,
			error: "Inspection not found."
		};
		if ([
			"cancelled",
			"access_declined",
			"declined",
			"completed",
			"report_ready",
			"settled"
		].includes(ins.status)) return {
			ok: false,
			error: "This inspection is no longer open."
		};
		try {
			const fresh = toQuote(await respondQuote(quoteId, action));
			set((st) => ({ inspectionQuotes: st.inspectionQuotes.map((x) => x.id === quoteId ? {
				...x,
				...fresh,
				propertyId: q.propertyId,
				inspectorId: q.inspectorId,
				studentId: q.studentId,
				conversationId: q.conversationId
			} : x) }));
			try {
				const row = toInspection(await getInspection(q.inspectionId));
				set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
			} catch {}
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not respond to the request.")
			};
		}
	},
	withdrawQuote: (_quoteId) => {
		return {
			ok: false,
			error: "Withdrawing a payment request is not supported by the backend yet. Ask the student to decline it instead."
		};
	},
	/** Mock checkout for an accepted inspection quote. Payment success → awaiting property access. */
	payInspectionQuote: async (quoteId) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const q = get().inspectionQuotes.find((x) => x.id === quoteId);
		if (!q) return {
			ok: false,
			error: "Quote not found."
		};
		if (q.studentId !== user.id) return {
			ok: false,
			error: "Not your quote."
		};
		const insPay = get().inspections.find((i) => i.id === q.inspectionId);
		if (!insPay) return {
			ok: false,
			error: "Inspection not found."
		};
		const latestAccepted = get().inspectionQuotes.filter((x) => x.inspectionId === q.inspectionId && x.status === "accepted").sort((a, b) => (b.version ?? 1) - (a.version ?? 1))[0];
		const existingPay = get().payments.find((p) => p.kind === "inspection" && p.inspectionId === q.inspectionId && (p.status === "captured" || p.status === "settled"));
		const payGuard = canPayQuote(q, insPay, latestAccepted, Boolean(existingPay));
		if (!payGuard.ok) return {
			ok: false,
			error: payGuard.reason
		};
		try {
			const res = await payQuote(quoteId);
			const row = toInspection(await getInspection(q.inspectionId));
			set((st) => ({
				inspections: mergeServerRows(st.inspections, [row]),
				inspectionQuotes: st.inspectionQuotes.map((x) => x.id === quoteId ? {
					...x,
					status: "paid",
					paymentId: res.payment_id
				} : x)
			}));
			get().loadPayments({ force: true }).then(() => get().loadConversations({ force: true })).then(() => get().loadInspections({ force: true }));
			const mock = Boolean(res.note && res.note.toLowerCase().includes("mock"));
			return {
				ok: true,
				paymentId: res.payment_id,
				note: res.note,
				mock
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Payment could not be completed.")
			};
		}
	},
	cancelInspection: async (_inspectionId, _reason, _trigger) => {
		return {
			ok: false,
			error: "Cancelling an inspection is not supported by the backend yet. Contact support if you need to stop a booked inspection."
		};
	},
	advanceRefund: async (_refundId, _to) => {
		return {
			ok: false,
			error: "Advancing a refund is not supported. Refunds are processed automatically after access is declined."
		};
	},
	markInspectionNotCompleted: async (_inspectionId) => {
		return {
			ok: false,
			error: "Marking an inspection as not completed is not supported by the backend yet."
		};
	},
	toggleSave: async (propertyId) => {
		const wasSaved = get().savedIds.includes(propertyId);
		set((st) => ({ savedIds: wasSaved ? st.savedIds.filter((id) => id !== propertyId) : [...st.savedIds, propertyId] }));
		try {
			const res = wasSaved ? await unsaveProperty(propertyId) : await saveProperty(propertyId);
			set((st) => ({ savedIds: res.saved ? st.savedIds.includes(propertyId) ? st.savedIds : [...st.savedIds, propertyId] : st.savedIds.filter((id) => id !== propertyId) }));
			return { ok: true };
		} catch (err) {
			set((st) => ({ savedIds: wasSaved ? st.savedIds.includes(propertyId) ? [...st.savedIds, propertyId] : st.savedIds : st.savedIds.filter((id) => id !== propertyId) }));
			return {
				ok: false,
				error: apiErrorText(err)
			};
		}
	},
	sendMessage: async (conversationId, body, extras) => {
		const s = get();
		const user = s.currentUser();
		if (!user) return { blocked: true };
		const conv = s.conversations.find((c) => c.id === conversationId);
		if (!conv) return { blocked: true };
		if (conv.restricted) return { blocked: true };
		if (conv.context === "roommate" && conv.roommateListingId) {
			if (!canAccessRoommateChat(s.roommateConnections.find((c) => c.listingId === conv.roommateListingId && c.paid && (c.seekerId === user.id && c.creatorId === conv.participantIds.find((id) => id !== user.id) || c.creatorId === user.id && c.seekerId === conv.participantIds.find((id) => id !== user.id))))) return { blocked: true };
		}
		if (!(Boolean(body.trim()) || Boolean(extras?.attachments?.length) || Boolean(extras?.voiceUrl))) return { blocked: true };
		let warned;
		let circumventionWarnings = conv.circumventionWarnings;
		let restricted = conv.restricted;
		if (conv.context === "rental" && body.trim()) {
			const hit = detectCircumvention(body);
			if (hit) {
				warned = hit;
				circumventionWarnings += 1;
				if (circumventionWarnings >= 3) restricted = true;
			}
		}
		try {
			const msg = toMessage(await sendMessage(conversationId, body.trim() || (extras?.voiceUrl ? "Voice note" : extras?.attachments?.length ? "Attachment" : "")));
			set((st) => ({
				messages: mergeServerRows(st.messages, [msg]),
				conversations: st.conversations.map((c) => c.id === conversationId ? {
					...c,
					circumventionWarnings,
					restricted,
					updatedAt: msg.createdAt
				} : c)
			}));
			return {
				warned,
				blocked: restricted && circumventionWarnings >= 3
			};
		} catch (err) {
			return {
				blocked: true,
				warned: apiErrorText(err, "Message could not be sent.")
			};
		}
	},
	markConversationRead: (conversationId) => {
		const s = get();
		const user = s.currentUser();
		if (!user) return;
		set({ conversations: s.conversations.map((c) => c.id === conversationId ? {
			...c,
			lastReadAt: {
				...c.lastReadAt ?? {},
				[user.id]: now()
			}
		} : c) });
	},
	unreadConversationCount: () => {
		const s = get();
		const user = s.currentUser();
		if (!user) return 0;
		return s.conversations.filter((c) => {
			if (!c.participantIds.includes(user.id)) return false;
			const lastRead = c.lastReadAt?.[user.id];
			const msgs = s.messages.filter((m) => m.conversationId === c.id);
			if (!msgs.length) return false;
			const latestOther = msgs.filter((m) => m.senderId !== user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
			if (!latestOther) return false;
			if (!lastRead) return true;
			return latestOther.createdAt > lastRead;
		}).length;
	},
	startRentalConversation: async (propertyId) => {
		const s = get();
		const user = s.currentUser();
		const property = s.properties.find((p) => p.id === propertyId);
		if (!user || !property) return {
			ok: false,
			error: "Not found."
		};
		const other = property.agentId ?? property.landlordId;
		const existing = s.conversations.find((c) => c.context === "rental" && c.propertyId === propertyId && c.participantIds.includes(user.id) && c.participantIds.includes(other));
		if (existing) return {
			ok: true,
			conversationId: existing.id
		};
		return {
			ok: false,
			error: "No conversation yet. Rental chats open automatically after an inspection is paid or a payment request is sent."
		};
	},
	startInspectionInquiry: async (propertyId, inspectorId) => {
		const s = get();
		const user = s.currentUser();
		const inspector = s.users.find((u) => u.id === inspectorId);
		if (!user || user.role !== "student" && user.role !== "seeker") return {
			ok: false,
			error: "Students and apartment seekers only."
		};
		if (!inspector || inspector.role !== "inspector") return {
			ok: false,
			error: "Inspector not found."
		};
		const existing = s.inspections.find((ins) => ins.propertyId === propertyId && ins.seekerId === user.id && ins.inspectorId === inspectorId && ![
			"cancelled",
			"completed",
			"report_ready",
			"settled",
			"declined",
			"access_declined"
		].includes(ins.status));
		if (existing) return {
			ok: true,
			inspectionId: existing.id
		};
		try {
			const inspection = toInspection(await requestInspection({
				property_id: propertyId,
				inspector_id: inspectorId
			}));
			set((st) => ({ inspections: mergeServerRows(st.inspections, [inspection]) }));
			return {
				ok: true,
				inspectionId: inspection.id
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not request an inspection.")
			};
		}
	},
	bookAndPayInspection: (_propertyId, _inspectorId) => {
		console.warn("[Fanecto] bookAndPayInspection is deprecated; use startInspectionInquiry + quote flow.");
		return "";
	},
	acceptInspection: async (inspectionId) => {
		return {
			ok: false,
			error: "Accepting an inspection directly is not supported. Send a quote instead — the student accepts and pays, then property access is requested."
		};
	},
	declineInspection: async (inspectionId) => {
		return {
			ok: false,
			error: "Declining an inspection directly is not supported. Decline the pending quote instead."
		};
	},
	startRefund: async (_inspectionId, _trigger) => {
		return {
			ok: false,
			error: "Manual refunds are not supported. A refund is created automatically when property access is declined."
		};
	},
	approvePropertyAccess: async (inspectionId) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return {
			ok: false,
			error: "Inspection not found."
		};
		const guard = canDecideAccess(ins, user, get().properties.find((p) => p.id === ins.propertyId), get().payments.some((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled")));
		if (!guard.ok) return {
			ok: false,
			error: guard.reason
		};
		try {
			const row = toInspection(await decideAccess(inspectionId, { decision: "approve" }));
			set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not approve access.")
			};
		}
	},
	declinePropertyAccess: async (inspectionId) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return {
			ok: false,
			error: "Inspection not found."
		};
		const guard = canDecideAccess(ins, user, get().properties.find((p) => p.id === ins.propertyId), get().payments.some((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled")));
		if (!guard.ok) return {
			ok: false,
			error: guard.reason
		};
		try {
			const row = toInspection(await decideAccess(inspectionId, { decision: "decline" }));
			set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
			get().loadPayments({ force: true });
			get().loadInspections({ force: true });
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not decline access.")
			};
		}
	},
	suggestInspectionTime: async (inspectionId, iso) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return {
			ok: false,
			error: "Inspection not found."
		};
		const guard = canDecideAccess(ins, user, get().properties.find((p) => p.id === ins.propertyId), get().payments.some((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled")));
		if (!guard.ok) return {
			ok: false,
			error: guard.reason
		};
		try {
			const row = toInspection(await decideAccess(inspectionId, {
				decision: "suggest_time",
				suggested_scheduled_at: iso
			}));
			set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not suggest a time.")
			};
		}
	},
	startInspection: async (_inspectionId) => {
		return {
			ok: false,
			error: "Starting an inspection is not supported by the backend yet. Use the quote and report flow."
		};
	},
	saveInspectionReportDraft: (inspectionId, report) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return {
			ok: false,
			error: "Not found."
		};
		canSubmitReport(ins, user.id);
		if (ins.inspectorId !== user.id) return {
			ok: false,
			error: "Only the assigned inspector can edit this report."
		};
		if (ins.reportStatus === "ready") return {
			ok: false,
			error: "Report already submitted."
		};
		if ([
			"cancelled",
			"access_declined",
			"declined",
			"no_show"
		].includes(ins.status)) return {
			ok: false,
			error: "Can't edit a report for a closed inspection."
		};
		set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId ? {
			...i,
			report,
			reportStatus: "draft"
		} : i) }));
		return { ok: true };
	},
	completeInspection: async (inspectionId, report) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return {
			ok: false,
			error: "Not found."
		};
		const guard = canSubmitReport(ins, user.id);
		if (!guard.ok) return {
			ok: false,
			error: guard.reason
		};
		if (ins.reportStatus === "ready") return {
			ok: false,
			error: "Report already submitted."
		};
		if (!get().payments.some((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled" || p.status === "settlement_pending"))) return {
			ok: false,
			error: "Payment must be captured before submitting a report."
		};
		try {
			await submitReport(inspectionId, report);
			try {
				const row = toInspection(await getInspection(inspectionId));
				set((st) => ({ inspections: mergeServerRows(st.inspections, [row]) }));
			} catch {}
			const existingPrompt = get().reviewPrompts?.find?.((rp) => rp.interactionId === inspectionId);
			set((st) => {
				const prompts = Array.isArray(st.reviewPrompts) ? st.reviewPrompts : [];
				const nextPrompts = existingPrompt || prompts.some((p) => p.interactionId === inspectionId) ? prompts : [{
					id: nid("rp"),
					interactionId: inspectionId,
					targetUserId: ins.inspectorId,
					seekerId: ins.seekerId,
					createdAt: now()
				}, ...prompts];
				return {
					inspections: st.inspections.map((i) => i.id === inspectionId ? {
						...i,
						report,
						reportStatus: "ready",
						submittedAt: now(),
						completedAt: now(),
						status: "report_ready",
						payoutStatus: "eligible"
					} : i),
					payments: st.payments.map((p) => p.kind === "inspection" && p.inspectionId === inspectionId && p.status === "captured" ? {
						...p,
						status: "settlement_pending"
					} : p),
					...prompts !== nextPrompts ? { reviewPrompts: nextPrompts } : {}
				};
			});
			get().loadPayments({ force: true });
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not submit the report.")
			};
		}
	},
	requestPayout: async (_inspectionId) => {
		return {
			ok: false,
			error: "Requesting a payout is not supported by the backend yet. Earnings become available once payouts are implemented."
		};
	},
	advancePayout: async (_payoutId, _to) => {
		return {
			ok: false,
			error: "Advancing a payout is not supported by the backend yet."
		};
	},
	rateInspection: async (_inspectionId, _rating, _comment) => {
		return {
			ok: false,
			error: "Rating an inspection is not supported by the backend yet."
		};
	},
	submitReview: async (_promptId, _rating, _text) => {
		return {
			ok: false,
			error: "Submitting a review is not supported by the backend yet."
		};
	},
	dismissPrompt: (promptId) => set((s) => ({ dismissedPrompts: [...s.dismissedPrompts, promptId] })),
	submitVerification: async (userId) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		if (user.id !== userId) return {
			ok: false,
			error: "Not allowed."
		};
		try {
			const serverUser = await submitIdentityVerification();
			set((s) => ({ users: s.users.map((u) => u.id === userId ? {
				...serverUser,
				...pickLocalFlags(u)
			} : u) }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not submit verification.")
			};
		}
	},
	saveListingDraft: (draft) => set({ listingDraft: draft }),
	publishListing: async (input) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Sign in first."
		};
		if (user.role === "student" || user.role === "seeker" || user.role === "inspector") return {
			ok: false,
			error: "Only landlords and verified agents can publish listings."
		};
		if (user.role === "agent" && user.verificationStatus !== "verified") return {
			ok: false,
			error: "Only verified agents can publish eligible listings."
		};
		if (user.accountStatus !== "active") return {
			ok: false,
			error: "Your account cannot publish listings right now."
		};
		const unsupported = [];
		if ((input.serviceCharge ?? 0) > 0) unsupported.push("estate / service charge");
		if ((input.totalUnits ?? 1) > 1 || (input.availableUnits ?? 1) < (input.totalUnits ?? 1)) unsupported.push("unit counts");
		if (input.videoUrl) unsupported.push("video URL");
		try {
			const published = await publishProperty((await createProperty(toCreateInput(input))).id);
			const keys = input.imageKeys ?? [];
			const imageErrors = [];
			let attached = 0;
			for (let i = 0; i < keys.length; i++) try {
				await attachPropertyImage(published.id, {
					object_key: keys[i],
					is_cover: i === 0,
					sort_order: i
				});
				attached += 1;
			} catch (err) {
				imageErrors.push(apiErrorText(err, "A photo could not be attached."));
			}
			let row = toProperty(published);
			if (attached > 0) try {
				row = toProperty(await getProperty(published.id));
			} catch {}
			set((st) => ({
				properties: mergeServerRows(st.properties, [row]),
				listingDraft: null
			}));
			return {
				ok: true,
				id: row.id,
				attachedImages: attached,
				imageErrors,
				unsupported
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Publishing failed.")
			};
		}
	},
	updatePropertyStatus: async (id, status) => {
		const prop = get().properties.find((p) => p.id === id);
		if (!prop) return {
			ok: false,
			error: "Listing not found."
		};
		if (prop.status === status) return { ok: true };
		if (status !== "published") return {
			ok: false,
			error: "This listing status is not supported by the backend yet (only draft → publish exists)."
		};
		try {
			const row = toProperty(await publishProperty(id));
			set((st) => ({ properties: mergeServerRows(st.properties, [row]) }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Updating the listing failed.")
			};
		}
	},
	updateAvailability: async (_propertyId, _availableUnits, _reason) => {
		return {
			ok: false,
			error: "Updating available units is not supported by the backend yet."
		};
	},
	createPaymentRequest: async (input) => {
		const s = get();
		const user = s.currentUser();
		if (!user) return {
			ok: false,
			error: "Sign in first."
		};
		if (user.role !== "landlord" && user.role !== "agent") return {
			ok: false,
			error: "Only landlords or agents can send rental payment requests."
		};
		if (!s.properties.find((p) => p.id === input.propertyId)) return {
			ok: false,
			error: "Property not found."
		};
		try {
			const row = toPaymentRequest(await createRentRequest({
				property_id: input.propertyId,
				to_user_id: input.toUserId,
				annual_rent: Math.max(0, Math.round(input.annualRent)),
				period_start: input.periodStart,
				period_end: input.periodEnd,
				due_date: input.dueDate,
				...input.notes ? { notes: input.notes } : {}
			}));
			set((st) => ({ paymentRequests: mergeServerRows(st.paymentRequests, [row]) }));
			get().loadRentRequests({ force: true });
			const unsupported = [];
			if (input.conversationId) unsupported.push("conversationId");
			if (input.agentCommission) unsupported.push("agentCommission");
			return {
				ok: true,
				id: row.id,
				unsupported: unsupported.length ? unsupported : void 0
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not send the payment request.")
			};
		}
	},
	payPaymentRequest: async (id) => {
		const s = get();
		const user = s.currentUser();
		if (!user) return {
			ok: false,
			error: "Sign in first."
		};
		const req = s.paymentRequests.find((r) => r.id === id);
		if (!req) return {
			ok: false,
			error: "Request not found."
		};
		if (req.toUserId !== user.id) return {
			ok: false,
			error: "This request is not for your account."
		};
		if (req.status !== "awaiting_payment") return {
			ok: false,
			error: "This request is no longer open."
		};
		try {
			const res = await payRentRequest(id);
			get().loadRentRequests({ force: true }).then(() => get().loadPayments({ force: true }));
			const mock = !res.provider || res.provider === "mock";
			return {
				ok: true,
				paymentId: res.payment_id,
				mock,
				note: mock ? "Captured by the backend's mock payment provider — no real bank transfer occurred." : `Captured via ${res.provider}.`
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Payment could not be completed.")
			};
		}
	},
	markNotificationsRead: async (userId) => {
		get();
		if (!userId) return {
			ok: false,
			error: "Not signed in."
		};
		try {
			await markAllNotificationsRead();
			set((st) => ({ notifications: st.notifications.map((n) => n.recipientId === userId ? {
				...n,
				read: true
			} : n) }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not mark notifications read.")
			};
		}
	},
	fileReport: async (_report) => {
		return {
			ok: false,
			error: "Filing a report is not supported by the backend yet."
		};
	},
	adminSetVerification: async (userId, status, reason) => {
		try {
			if (![
				"verified",
				"rejected",
				"pending"
			].includes(status)) return {
				ok: false,
				error: `The backend cannot set verification status to "${status}".`
			};
			const updated = await setVerificationStatus(userId, status);
			const actor = get().sessionUserId ?? "system";
			set((s) => ({
				users: s.users.map((u) => u.id === userId ? {
					...u,
					...updated,
					...pickLocalFlags(u)
				} : u),
				verifications: s.verifications.some((v) => v.userId === userId) ? s.verifications.map((v) => v.userId === userId ? {
					...v,
					status,
					reason,
					reviewedAt: now(),
					reviewerId: actor
				} : v) : [{
					id: nid("ver"),
					userId,
					status,
					submittedAt: now(),
					reviewedAt: now(),
					reviewerId: actor,
					reason,
					hasIdOnFile: true,
					phoneOnFile: true
				}, ...s.verifications]
			}));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not update verification.")
			};
		}
	},
	adminToggleFanectoVerified: async (_userId, _award, _reason) => {
		return {
			ok: false,
			error: "Awarding or revoking Fanecto Verified is not supported by the backend yet."
		};
	},
	adminSuspend: async (userId, reason) => {
		try {
			const updated = await setUserStatus(userId, "suspended", reason);
			set((s) => ({
				users: s.users.map((u) => u.id === userId ? {
					...u,
					...updated,
					...pickLocalFlags(u)
				} : u),
				suspensions: [{
					id: nid("sus"),
					targetUserId: userId,
					type: "suspended",
					reason,
					actorId: s.sessionUserId ?? "system",
					startAt: now(),
					status: "active"
				}, ...s.suspensions]
			}));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not suspend the account.")
			};
		}
	},
	adminLift: async (userId) => {
		try {
			const updated = await setUserStatus(userId, "active");
			set((s) => ({
				users: s.users.map((u) => u.id === userId ? {
					...u,
					...updated,
					...pickLocalFlags(u)
				} : u),
				suspensions: s.suspensions.map((x) => x.targetUserId === userId && x.status === "active" ? {
					...x,
					status: "lifted"
				} : x)
			}));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not lift the suspension.")
			};
		}
	},
	adminResolveReport: async (_id, _resolution, _status) => {
		return {
			ok: false,
			error: "Resolving a report is not supported by the backend yet."
		};
	},
	adminHideReview: async (_id) => {
		return {
			ok: false,
			error: "Hiding a review is not supported by the backend yet."
		};
	},
	settlePayment: async (_id) => {
		return {
			ok: false,
			error: "Manually settling a payment is not supported by the backend yet."
		};
	},
	upsertAgreement: async (_agreement) => {
		return {
			ok: false,
			error: "Saving a commission agreement is not supported by the backend yet."
		};
	},
	draftAgreement: async (_input) => {
		return {
			ok: false,
			error: "Drafting a commission agreement is not supported by the backend yet."
		};
	},
	proposeAgreementChange: async (_id, _userId, _note, _commissionValue) => {
		return {
			ok: false,
			error: "Proposing an agreement change is not supported by the backend yet."
		};
	},
	acceptAgreement: async (_id, _userId) => {
		return {
			ok: false,
			error: "Accepting an agreement is not supported by the backend yet."
		};
	},
	rejectAgreement: async (_id, _userId, _note) => {
		return {
			ok: false,
			error: "Rejecting an agreement is not supported by the backend yet."
		};
	},
	endAgreement: async (_id, _userId) => {
		return {
			ok: false,
			error: "Ending an agreement is not supported by the backend yet."
		};
	},
	revokeAuthorization: async (_id) => {
		return {
			ok: false,
			error: "Revoking an authorisation is not supported by the backend yet."
		};
	},
	addNotification: (n) => set((s) => ({ notifications: [{
		...n,
		id: nid("n"),
		createdAt: now(),
		read: false
	}, ...s.notifications] })),
	audit: (action, target, reason) => set((s) => ({ auditLogs: [{
		id: nid("au"),
		actorId: s.sessionUserId ?? "system",
		action,
		target,
		reason,
		createdAt: now()
	}, ...s.auditLogs] })),
	scheduleInspection: async (_inspectionId, _iso) => {
		return {
			ok: false,
			error: "Scheduling an inspection directly is not supported by the backend yet."
		};
	},
	setInspectionStatus: async (_inspectionId, _status) => {
		return {
			ok: false,
			error: "Setting an inspection status directly is not supported by the backend yet."
		};
	},
	payRent: async (_propertyId) => {
		return {
			ok: false,
			error: "Rent is paid from a payment request under Payments — direct rent capture is not supported by the backend yet."
		};
	},
	createRoommateListing: async (listing) => {
		if (!get().currentUser()) return {
			ok: false,
			error: "Not signed in."
		};
		if (!listing.title.trim() || !listing.location.trim()) return {
			ok: false,
			error: "Title and location are required."
		};
		try {
			const row = toRoommateListing(await createListing({
				title: listing.title.trim(),
				location: listing.location.trim(),
				contribution_ngn: Math.max(0, Math.round(listing.budget)),
				roommates_wanted: Math.max(1, listing.roommatesWanted || 1),
				...listing.bio ? { description: listing.bio } : {},
				...listing.amenities?.length ? { amenities_json: JSON.stringify(listing.amenities) } : {},
				...listing.lookingFor && listing.lookingFor !== "any" ? { gender_preference: listing.lookingFor } : {},
				...listing.moveIn ? { move_in_date: listing.moveIn } : {}
			}));
			set((st) => ({ roommateListings: mergeServerRows(st.roommateListings, [row]) }));
			get().loadRoommates({ force: true });
			const unsupported = [
				"school",
				"campus",
				"preferredArea",
				"housingType",
				"images",
				"age",
				"occupation",
				"level",
				"avatarUrl"
			].filter((k) => listing[k] !== void 0 && listing[k] !== "");
			return {
				ok: true,
				id: row.id,
				unsupported: unsupported.length ? unsupported : void 0
			};
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not publish the listing.")
			};
		}
	},
	payRoommateConnection: async (listingId) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const listing = get().roommateListings.find((l) => l.id === listingId);
		if (!listing) return {
			ok: false,
			error: "Listing not found."
		};
		if (listing.creatorId === user.id) return {
			ok: false,
			error: "You cannot connect to your own post."
		};
		if (!isRoommateListingAvailableForConnection(listing, get().roommateConnections)) return {
			ok: false,
			error: "This listing is not available for a new connection."
		};
		const existing = getActiveRoommateConnection(listingId, user.id, get().roommateConnections);
		if (existing?.paid && existing.status !== "declined") return {
			ok: false,
			error: "You already have an active request for this post."
		};
		try {
			const connection = toRoommateConnection(await connectToListing(listingId));
			set((st) => ({ roommateConnections: mergeServerRows(st.roommateConnections, [connection]) }));
			get().loadConnections({ force: true }).then(() => get().loadPayments({ force: true })).then(() => get().loadConversations({ force: true }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not connect to this listing.")
			};
		}
	},
	updateRoommateListing: async (_id, _patch) => {
		return {
			ok: false,
			error: "Updating a roommate listing is not supported by the backend yet."
		};
	},
	setRoommateListingStatus: async (_id, _status) => {
		return {
			ok: false,
			error: "Changing a roommate listing status is not supported by the backend yet."
		};
	},
	acceptRoommateConnection: async (connectionId) => {
		try {
			const connection = toRoommateConnection(await decideConnection(connectionId, true));
			set((st) => ({ roommateConnections: st.roommateConnections.map((c) => c.id === connectionId ? {
				...c,
				...connection
			} : c) }));
			get().loadConnections({ force: true }).then(() => get().loadConversations({ force: true }));
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not accept the request.")
			};
		}
	},
	declineRoommateConnection: async (connectionId) => {
		try {
			const connection = toRoommateConnection(await decideConnection(connectionId, false));
			set((st) => ({ roommateConnections: st.roommateConnections.map((c) => c.id === connectionId ? {
				...c,
				...connection
			} : c) }));
			get().loadConnections({ force: true });
			return { ok: true };
		} catch (err) {
			return {
				ok: false,
				error: apiErrorText(err, "Could not decline the request.")
			};
		}
	},
	resetDemo: () => set({
		...seed(),
		sessionUserId: get().sessionUserId
	})
}), {
	name: "fanecto-demo-v3",
	skipHydration: true,
	version: 2,
	migrate: () => ({
		sessionUserId: null,
		savedIds: [],
		dismissedPrompts: [],
		listingDraft: null
	}),
	partialize: (s) => ({
		sessionUserId: s.sessionUserId,
		savedIds: s.savedIds,
		dismissedPrompts: s.dismissedPrompts,
		listingDraft: s.listingDraft
	})
}), shallow);
function useCurrentFanectoUser() {
	return useFanecto((s) => s.users.find((u) => u.id === s.sessionUserId) ?? null);
}
//#endregion
export { rentalFee as A, login as C, propertyTypeLabel as D, propertyStatusLabel as E, useFanecto as F, verificationLabel as I, setAccessToken as M, startGoogle as N, register as O, useCurrentFanectoUser as P, isRoommateListingAvailableForConnection as S, paymentStatusLabel as T, hasActiveRoommateReservation as _, ROLE_LABEL as a, inspectionStatusLabel as b, agreementStatusLabel as c, fetchMe as d, formatDate as f, hasAccessToken as g, getActiveRoommateConnection as h, ROLE_HOME as i, rentalTotal as j, relativeTime as k, bedsLabel as l, formatNaira as m, HOSTEL_AMENITIES as n, ROOMMATE_CONNECTION_FEE as o, formatDateTime as p, PROPERTY_TYPES as r, SCHOOLS as s, AMENITIES as t, canAccessRoommateChat as u, initials as v, onUnauthorized as w, isApiError as x, inspectionSplit as y };
