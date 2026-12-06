import { n as persist, r as createWithEqualityFn, t as shallow } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/store-Bc5K6yAV.js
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
var INSPECTION_CANCELLABLE = [
	"requested",
	"payment_pending",
	"awaiting_property_authorization",
	"confirmed",
	"scheduled"
];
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
function canCancelInspection(inspection) {
	if (inspection.status === "cancelled") return {
		ok: false,
		reason: "Already cancelled."
	};
	if (inspection.status === "in_progress") return {
		ok: false,
		reason: "Visit already started. Contact support."
	};
	if (inspection.status === "completed" || inspection.status === "report_ready" || inspection.status === "settled" || inspection.status === "settlement_pending") return {
		ok: false,
		reason: "This inspection is already completed. Use Help & support if there's a problem."
	};
	if (!INSPECTION_CANCELLABLE.includes(inspection.status)) return {
		ok: false,
		reason: "This inspection can't be cancelled."
	};
	return { ok: true };
}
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
function canRate(inspection, actorId) {
	if (inspection.seekerId !== actorId) return {
		ok: false,
		reason: "Only the client can rate this inspection."
	};
	if (inspection.ratingSubmitted) return {
		ok: false,
		reason: "You already rated this inspection."
	};
	if (![
		"report_ready",
		"completed",
		"settlement_pending",
		"settled"
	].includes(inspection.status)) return {
		ok: false,
		reason: "Rate after the report is available."
	};
	return { ok: true };
}
function refundEligibleReason(inspection, hasCapturedPayment, hasSubmittedReport) {
	if (!hasCapturedPayment) return "not_applicable";
	if (hasSubmittedReport) return "not_applicable";
	return "eligible";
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
var DAY_KEYS = [
	"mon",
	"tue",
	"wed",
	"thu",
	"fri",
	"sat",
	"sun"
];
var DAY_LABELS = {
	mon: "Monday",
	tue: "Tuesday",
	wed: "Wednesday",
	thu: "Thursday",
	fri: "Friday",
	sat: "Saturday",
	sun: "Sunday"
};
var DAY_SHORT = {
	mon: "Mon",
	tue: "Tue",
	wed: "Wed",
	thu: "Thu",
	fri: "Fri",
	sat: "Sat",
	sun: "Sun"
};
function emptyDay() {
	return {
		mode: "unconfigured",
		slots: []
	};
}
function emptyWeek() {
	return {
		mon: emptyDay(),
		tue: emptyDay(),
		wed: emptyDay(),
		thu: emptyDay(),
		fri: emptyDay(),
		sat: emptyDay(),
		sun: emptyDay()
	};
}
function emptyAvailabilityConfig(serviceAreas = []) {
	return {
		status: "not_configured",
		week: emptyWeek(),
		serviceAreas: [...serviceAreas]
	};
}
/** Resolve config: structured availability, or migrate legacy serviceAreas only. */
function resolveAvailability(user) {
	if (!user) return emptyAvailabilityConfig();
	if (user.availability) {
		const week = {
			...emptyWeek(),
			...user.availability.week
		};
		for (const k of DAY_KEYS) {
			if (!week[k]) week[k] = emptyDay();
			if (!week[k].slots) week[k] = {
				...week[k],
				slots: []
			};
		}
		return {
			status: user.availability.status ?? "not_configured",
			week,
			serviceAreas: user.availability.serviceAreas?.length ? [...user.availability.serviceAreas] : [...user.serviceAreas ?? []],
			updatedAt: user.availability.updatedAt
		};
	}
	return emptyAvailabilityConfig(user.serviceAreas ?? []);
}
function toMinutes(hhmm) {
	const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
	if (!m) return null;
	return Number(m[1]) * 60 + Number(m[2]);
}
function formatSlot(s) {
	return `${s.start} – ${s.end}`;
}
function slotsOverlap(a, b) {
	const as = toMinutes(a.start);
	const ae = toMinutes(a.end);
	const bs = toMinutes(b.start);
	const be = toMinutes(b.end);
	if (as == null || ae == null || bs == null || be == null) return false;
	return as < be && bs < ae;
}
function validateSlot(start, end, existing, editingId) {
	if (!start.trim() || !end.trim()) return {
		ok: false,
		error: "Enter both start and end times."
	};
	const s = toMinutes(start);
	const e = toMinutes(end);
	if (s == null || e == null) return {
		ok: false,
		error: "Use a valid time (24-hour HH:mm)."
	};
	if (e <= s) return {
		ok: false,
		error: "End time must be later than start time on the same day."
	};
	const candidate = {
		id: editingId ?? "new",
		start,
		end
	};
	for (const slot of existing) {
		if (editingId && slot.id === editingId) continue;
		if (slot.start === start && slot.end === end) return {
			ok: false,
			error: "This time slot already exists."
		};
		if (slotsOverlap(candidate, slot)) return {
			ok: false,
			error: "This time overlaps another slot on the same day."
		};
	}
	return { ok: true };
}
function countConfiguredDays(week) {
	return DAY_KEYS.filter((k) => week[k]?.mode === "available" && (week[k].slots?.length ?? 0) > 0).length;
}
function countSlots(week) {
	return DAY_KEYS.reduce((n, k) => n + (week[k]?.slots?.length ?? 0), 0);
}
function hasUsableSchedule(week) {
	return countConfiguredDays(week) > 0;
}
function canOpenAvailability(cfg) {
	const missing = [];
	if (!hasUsableSchedule(cfg.week)) missing.push("at least one working day with hours");
	if (!cfg.serviceAreas.length) missing.push("at least one service area");
	return {
		ok: missing.length === 0,
		missing
	};
}
function normalizeAreaName(name) {
	return name.trim().replace(/\s+/g, " ");
}
function isDuplicateArea(name, areas) {
	const n = normalizeAreaName(name).toLowerCase();
	return areas.some((a) => a.toLowerCase() === n);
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
	rentObligations: []
});
var useFanecto = createWithEqualityFn()(persist((set, get) => ({
	...seed(),
	currentUser: () => get().users.find((u) => u.id === get().sessionUserId) ?? null,
	signIn: (userId) => set({ sessionUserId: userId }),
	signOut: () => set({ sessionUserId: null }),
	submitIdentityVerification: (documentLabel) => {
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
		set((st) => ({
			users: st.users.map((u) => u.id === user.id ? {
				...u,
				verificationStatus: "pending",
				identitySubmittedAt: now(),
				identityDocumentLabel: label
			} : u),
			verifications: st.verifications.some((v) => v.userId === user.id) ? st.verifications.map((v) => v.userId === user.id ? {
				...v,
				status: "pending",
				submittedAt: now(),
				hasIdOnFile: true,
				phoneOnFile: true,
				reason: void 0
			} : v) : [{
				id: nid("ver"),
				userId: user.id,
				status: "pending",
				submittedAt: now(),
				hasIdOnFile: true,
				phoneOnFile: true
			}, ...st.verifications]
		}));
		return { ok: true };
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
	updateCurrentUser: (patch) => {
		const id = get().sessionUserId;
		if (!id) return;
		set((st) => ({ users: st.users.map((u) => {
			if (u.id !== id) return u;
			const next = {
				...u,
				...patch
			};
			if (patch.firstName || patch.lastName) next.displayName = `${patch.firstName ?? u.firstName} ${patch.lastName ?? u.lastName}`.trim();
			if ("feeRangeMin" in patch && patch.feeRangeMin === void 0) delete next.feeRangeMin;
			if ("feeRangeMax" in patch && patch.feeRangeMax === void 0) delete next.feeRangeMax;
			return next;
		}) }));
	},
	saveInspectorAvailability: (patch) => {
		const user = get().currentUser();
		if (!user || user.role !== "inspector") return {
			ok: false,
			error: "Inspectors only."
		};
		const current = resolveAvailability(user);
		const next = {
			status: patch.status ?? current.status,
			week: patch.week ? {
				...current.week,
				...patch.week
			} : current.week,
			serviceAreas: patch.serviceAreas !== void 0 ? [...patch.serviceAreas] : [...current.serviceAreas],
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		if (next.status === "open") {
			if (!canOpenAvailability(next).ok) next.status = "paused";
		}
		set((st) => ({ users: st.users.map((u) => u.id === user.id ? {
			...u,
			availability: next,
			serviceAreas: next.serviceAreas
		} : u) }));
		return { ok: true };
	},
	setInspectorAvailabilityStatus: (status) => {
		const user = get().currentUser();
		if (!user || user.role !== "inspector") return {
			ok: false,
			error: "Inspectors only."
		};
		const current = resolveAvailability(user);
		if (status === "open") {
			const gate = canOpenAvailability(current);
			if (!gate.ok) return {
				ok: false,
				error: `Finish setup first: ${gate.missing.join(" and ")}.`
			};
		}
		const next = {
			...current,
			status,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		set((st) => ({ users: st.users.map((u) => u.id === user.id ? {
			...u,
			availability: next,
			serviceAreas: next.serviceAreas
		} : u) }));
		return { ok: true };
	},
	submitSupportTicket: (input) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		if (!input.subject.trim() || !input.description.trim()) return {
			ok: false,
			error: "Subject and description are required."
		};
		const id = `FCT-SUP-${Math.floor(1e4 + Math.random() * 89999)}`;
		const row = {
			id,
			userId: user.id,
			category: input.category,
			subject: input.subject.trim(),
			description: input.description.trim(),
			relatedRef: input.relatedRef?.trim() || void 0,
			status: "submitted",
			createdAt: now()
		};
		set((st) => ({ supportTickets: [row, ...st.supportTickets] }));
		return {
			ok: true,
			id
		};
	},
	savePayoutAccount: (input) => {
		const user = get().currentUser();
		if (!user || user.role !== "inspector") return {
			ok: false,
			error: "Inspectors only."
		};
		const acct = input.accountNumber.replace(/\D/g, "");
		if (!input.bankName.trim()) return {
			ok: false,
			error: "Select a bank."
		};
		if (acct.length < 10) return {
			ok: false,
			error: "Enter a valid account number."
		};
		if (!input.accountName.trim()) return {
			ok: false,
			error: "Confirm the account name."
		};
		const id = nid("pa");
		const masked = acct.length > 4 ? `${"*".repeat(Math.max(0, acct.length - 4))}${acct.slice(-4)}` : "****";
		const row = {
			id,
			userId: user.id,
			bankName: input.bankName.trim(),
			accountNumber: acct,
			accountName: input.accountName.trim(),
			resolvedAccountName: input.resolvedAccountName?.trim() || input.accountName.trim(),
			status: "ready_for_review",
			consentVersion: "payout-consent-v1-provisional",
			consentAt: now(),
			updatedAt: now()
		};
		const consent = {
			id: nid("pc"),
			userId: user.id,
			payoutAccountId: id,
			consentVersion: "payout-consent-v1-provisional",
			consentText: input.consentText,
			confirmed: true,
			createdAt: now(),
			resolvedAccountName: row.resolvedAccountName,
			bankName: row.bankName,
			accountNumberMasked: masked
		};
		set((st) => ({
			payoutAccounts: [row, ...st.payoutAccounts.filter((p) => p.userId !== user.id)],
			payoutConsents: [consent, ...st.payoutConsents],
			users: st.users.map((u) => u.id === user.id ? {
				...u,
				payoutAccountId: id
			} : u)
		}));
		return {
			ok: true,
			id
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
	createInspectionQuote: (input) => {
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
		const id = nid("iq");
		const convId = input.conversationId ?? get().conversations.find((cv) => cv.inspectionId === ins.id)?.id;
		set((st) => {
			const prev = st.inspectionQuotes.map((q) => q.inspectionId === input.inspectionId && [
				"awaiting_student",
				"accepted",
				"payment_pending"
			].includes(q.status) ? {
				...q,
				status: "superseded",
				supersededBy: id
			} : q);
			const prevMax = st.inspectionQuotes.filter((q) => q.inspectionId === input.inspectionId).reduce((m, q) => Math.max(m, q.version ?? 1), 0);
			const quote = {
				id,
				inspectionId: input.inspectionId,
				conversationId: convId,
				propertyId: ins.propertyId,
				inspectorId: user.id,
				studentId: ins.seekerId,
				scheduledAt: input.scheduledAt,
				inspectionFee: fees.inspectionFee,
				transportFee: fees.transportFee,
				otherFee: fees.otherFee,
				otherLabel: fees.otherLabel,
				totalPayable: fees.totalPayable,
				fanectoShare: fees.fanectoShare,
				inspectorShare: fees.inspectorShare,
				note: input.note,
				status: "awaiting_student",
				createdAt: now(),
				version: prevMax + 1,
				expiresAt: new Date(Date.now() + 1728e5).toISOString()
			};
			const notifs = [{
				id: nid("n"),
				recipientId: ins.seekerId,
				type: "inspection_quote",
				title: "New payment request",
				body: `New payment request from ${user.displayName}: ₦${fees.totalPayable.toLocaleString("en-NG")}`,
				href: "/payments",
				read: false,
				createdAt: now()
			}];
			return {
				inspectionQuotes: [quote, ...prev],
				messages: convId ? [{
					id: nid("m"),
					conversationId: convId,
					senderId: user.id,
					body: "Payment request sent",
					createdAt: now(),
					kind: "quote",
					quoteId: id
				}, ...st.messages] : st.messages,
				notifications: [...notifs, ...st.notifications]
			};
		});
		return {
			ok: true,
			id
		};
	},
	respondInspectionQuote: (quoteId, action) => {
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
		const convId = q.conversationId ?? get().conversations.find((cv) => cv.inspectionId === ins.id)?.id;
		set((st) => {
			const accepted = action === "accept";
			const messages = [...st.messages];
			if (convId && !accepted) messages.unshift({
				id: nid("m"),
				conversationId: convId,
				senderId: user.id,
				body: "Request declined",
				createdAt: now(),
				kind: "system"
			});
			const notifs = [{
				id: nid("n"),
				recipientId: q.inspectorId,
				type: "inspection_quote",
				title: accepted ? "Request accepted" : "Price declined",
				body: accepted ? `${user.displayName} accepted your request. Waiting for payment.` : `${user.displayName} declined your price.`,
				href: "/inspector/inspections",
				read: false,
				createdAt: now()
			}];
			return {
				inspectionQuotes: st.inspectionQuotes.map((x) => x.id === quoteId ? {
					...x,
					status: accepted ? "accepted" : "declined",
					respondedAt: now(),
					acceptedAt: accepted ? now() : x.acceptedAt
				} : x),
				inspections: st.inspections.map((i) => i.id === q.inspectionId ? accepted ? {
					...i,
					status: "payment_pending",
					fee: q.totalPayable,
					scheduledAt: q.scheduledAt
				} : {
					...i,
					status: "declined",
					chatUnlocked: false,
					payoutStatus: "not_applicable"
				} : i),
				messages,
				notifications: [...notifs, ...st.notifications]
			};
		});
		return { ok: true };
	},
	withdrawQuote: (quoteId) => {
		const user = get().currentUser();
		if (!user || user.role !== "inspector") return {
			ok: false,
			error: "Inspectors only."
		};
		const q = get().inspectionQuotes.find((x) => x.id === quoteId);
		if (!q) return {
			ok: false,
			error: "Quote not found."
		};
		if (q.inspectorId !== user.id) return {
			ok: false,
			error: "Not your quote."
		};
		if (q.status !== "awaiting_student" && q.status !== "accepted") return {
			ok: false,
			error: "This request can no longer be withdrawn."
		};
		const convId = q.conversationId ?? get().conversations.find((cv) => cv.inspectionId === q.inspectionId)?.id;
		const wasAccepted = q.status === "accepted";
		set((st) => ({
			inspectionQuotes: st.inspectionQuotes.map((x) => x.id === quoteId ? {
				...x,
				status: "cancelled",
				withdrawnAt: now(),
				respondedAt: now()
			} : x),
			inspections: st.inspections.map((i) => i.id === q.inspectionId && wasAccepted && i.status === "payment_pending" ? {
				...i,
				status: "requested"
			} : i),
			messages: convId ? [{
				id: nid("m"),
				conversationId: convId,
				senderId: user.id,
				body: "Request withdrawn",
				createdAt: now(),
				kind: "system"
			}, ...st.messages] : st.messages,
			notifications: [{
				id: nid("n"),
				recipientId: q.studentId,
				type: "inspection_quote",
				title: "Request withdrawn",
				body: `${user.displayName} withdrew the payment request.`,
				href: convId ? `/messages?c=${convId}` : "/inspections",
				read: false,
				createdAt: now()
			}, ...st.notifications]
		}));
		return { ok: true };
	},
	/** Mock checkout for an accepted inspection quote. Payment success → awaiting property access. */
	payInspectionQuote: (quoteId, opts) => {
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
		if (q.scheduledAt) {
			const when = new Date(q.scheduledAt).getTime();
			const overlapMs = 72e5;
			if (get().inspections.find((i) => {
				if (i.inspectorId !== q.inspectorId || i.id === insPay.id) return false;
				if (!ACTIVE_SLOT_STATUSES.includes(i.status)) return false;
				if (!i.scheduledAt) return false;
				return Math.abs(new Date(i.scheduledAt).getTime() - when) < overlapMs;
			})) return {
				ok: false,
				error: "That time is no longer available. Ask the inspector for a new payment request."
			};
		}
		const payId = nid("pay");
		const reference = `FCT-INS-${Math.floor(1e4 + Math.random() * 89999)}`;
		let convId = q.conversationId ?? get().conversations.find((cv) => cv.inspectionId === q.inspectionId)?.id;
		const prop = get().properties.find((p) => p.id === q.propertyId);
		if (!convId) {
			const newConv = {
				id: nid("cv"),
				context: "inspection",
				title: `Inspection · ${prop?.title ?? "Property"}`,
				participantIds: [user.id, q.inspectorId],
				propertyId: q.propertyId,
				inspectionId: q.inspectionId,
				circumventionWarnings: 0,
				restricted: false,
				updatedAt: now()
			};
			convId = newConv.id;
			set((st) => ({
				conversations: [newConv, ...st.conversations],
				messages: [{
					id: nid("m"),
					conversationId: newConv.id,
					senderId: "system",
					body: "Payment received. Chat is now open for logistics only. Price is locked.",
					createdAt: now(),
					kind: "system"
				}, ...st.messages]
			}));
		}
		if (opts?.simulateFailure) {
			const failedPayment = {
				id: payId,
				kind: "inspection",
				inspectionId: q.inspectionId,
				payerId: user.id,
				inspectorId: q.inspectorId,
				amount: q.totalPayable,
				fanectoShare: q.fanectoShare,
				inspectorShare: q.inspectorShare,
				status: "failed",
				createdAt: now(),
				reference,
				quoteId: q.id,
				failureReason: "Card declined (demo)"
			};
			set((st) => ({
				payments: [failedPayment, ...st.payments],
				messages: convId ? [{
					id: nid("m"),
					conversationId: convId,
					senderId: user.id,
					body: "Payment failed (demo)",
					createdAt: now(),
					kind: "system"
				}, ...st.messages] : st.messages,
				notifications: [{
					id: nid("n"),
					recipientId: user.id,
					type: "inspection_payment",
					title: "Payment failed (demo)",
					body: "Card declined (demo). You can try again.",
					href: convId ? `/messages?c=${convId}` : "/payments",
					read: false,
					createdAt: now()
				}, ...st.notifications]
			}));
			return {
				ok: false,
				error: "Card declined (demo)"
			};
		}
		const payment = {
			id: payId,
			kind: "inspection",
			inspectionId: q.inspectionId,
			payerId: user.id,
			inspectorId: q.inspectorId,
			amount: q.totalPayable,
			fanectoShare: q.fanectoShare,
			inspectorShare: q.inspectorShare,
			status: "captured",
			createdAt: now(),
			reference,
			quoteId: q.id
		};
		const notifs = [{
			id: nid("n"),
			recipientId: user.id,
			type: "inspection_payment",
			title: "Payment received (demo)",
			body: "Payment received. Waiting for access approval.",
			href: convId ? `/messages?c=${convId}` : "/inspections",
			read: false,
			createdAt: now()
		}, {
			id: nid("n"),
			recipientId: q.inspectorId,
			type: "inspection_payment",
			title: "Payment received (demo)",
			body: "Payment received. Waiting for access approval. You can't visit yet.",
			href: convId ? `/inspector/messages?c=${convId}` : "/inspector/inspections",
			read: false,
			createdAt: now()
		}];
		if (prop?.landlordId) notifs.push({
			id: nid("n"),
			recipientId: prop.landlordId,
			type: "inspection_update",
			title: "Access request",
			body: `An inspector is scheduled to visit ${prop.title}${q.scheduledAt ? ` on ${new Date(q.scheduledAt).toLocaleString("en-NG")}` : ""}.`,
			href: "/landlord/inspections",
			read: false,
			createdAt: now()
		});
		if (prop?.agentId && prop.agentId !== prop.landlordId) notifs.push({
			id: nid("n"),
			recipientId: prop.agentId,
			type: "inspection_update",
			title: "Access request",
			body: `An inspector is scheduled to visit ${prop.title}${q.scheduledAt ? ` on ${new Date(q.scheduledAt).toLocaleString("en-NG")}` : ""}.`,
			href: "/agent/inspections",
			read: false,
			createdAt: now()
		});
		set((st) => ({
			payments: [payment, ...st.payments],
			inspectionQuotes: st.inspectionQuotes.map((x) => x.id === quoteId ? {
				...x,
				status: "paid",
				paymentId: payId
			} : x),
			inspections: st.inspections.map((i) => i.id === q.inspectionId ? {
				...i,
				status: "awaiting_property_authorization",
				paidAt: now(),
				chatUnlocked: true,
				fee: q.totalPayable,
				scheduledAt: q.scheduledAt,
				propertyAuthorizationStatus: "pending",
				payoutStatus: "pending"
			} : i),
			messages: convId ? [{
				id: nid("m"),
				conversationId: convId,
				senderId: user.id,
				body: "Payment received (demo)",
				createdAt: now(),
				kind: "system"
			}, ...st.messages] : st.messages,
			notifications: [...notifs, ...st.notifications]
		}));
		return { ok: true };
	},
	cancelInspection: (inspectionId, reason, trigger) => {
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
		if (ins.seekerId !== user.id && ins.inspectorId !== user.id) return {
			ok: false,
			error: "Not allowed."
		};
		if (ins.status === "cancelled") return {
			ok: false,
			error: "Already cancelled."
		};
		const cancelGuard = canCancelInspection(ins);
		if (!cancelGuard.ok) return {
			ok: false,
			error: cancelGuard.reason
		};
		const who = trigger ?? (user.id === ins.seekerId ? "student_cancel" : reason?.toLowerCase().includes("unavailable") ? "property_unavailable" : "inspector_cancel");
		const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;
		set((st) => ({
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				status: "cancelled",
				cancellationReason: reason ?? who,
				cancelledAt: now(),
				cancelledBy: user.id,
				propertyAuthorizationStatus: i.propertyAuthorizationStatus === "pending" || i.propertyAuthorizationStatus === "reschedule_suggested" ? "not_required" : i.propertyAuthorizationStatus,
				payoutStatus: "not_applicable"
			} : i),
			inspectionQuotes: st.inspectionQuotes.map((q) => q.inspectionId === inspectionId && ![
				"paid",
				"cancelled",
				"superseded",
				"declined"
			].includes(q.status) ? {
				...q,
				status: "cancelled",
				withdrawnAt: now()
			} : q),
			messages: convId ? [{
				id: nid("m"),
				conversationId: convId,
				senderId: user.id,
				body: "Inspection cancelled",
				createdAt: now(),
				kind: "system"
			}, ...st.messages] : st.messages,
			notifications: [{
				id: nid("n"),
				recipientId: user.id === ins.seekerId ? ins.inspectorId : ins.seekerId,
				type: "inspection_update",
				title: "Inspection cancelled",
				body: reason ? `Cancelled: ${reason}` : "This inspection was cancelled.",
				href: user.id === ins.seekerId ? "/inspector/inspections" : "/inspections",
				read: false,
				createdAt: now()
			}, ...st.notifications]
		}));
		if (!get().startRefund(inspectionId, who).ok) set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId && !i.refundStatus ? {
			...i,
			refundStatus: "not_applicable"
		} : i) }));
		return { ok: true };
	},
	advanceRefund: (refundId, to) => {
		const user = get().currentUser();
		if (!user || user.role !== "admin") return {
			ok: false,
			error: "Admin only (demo simulation)."
		};
		const refund = get().inspectionRefunds.find((r) => r.id === refundId);
		if (!refund) return {
			ok: false,
			error: "Refund not found."
		};
		if (!({
			initiated: ["processing", "failed"],
			processing: ["refunded", "failed"],
			failed: ["processing"]
		}[refund.status] ?? []).includes(to)) return {
			ok: false,
			error: `Cannot move refund from ${refund.status} to ${to}.`
		};
		const paymentId = refund.paymentId;
		set((st) => {
			let payments = st.payments;
			let inspections = st.inspections;
			if (to === "refunded" && paymentId) {
				payments = st.payments.map((p) => p.id === paymentId ? {
					...p,
					status: "refunded",
					refundedAt: now()
				} : p);
				inspections = st.inspections.map((i) => i.id === refund.inspectionId ? {
					...i,
					refundStatus: "refunded"
				} : i);
			} else if (to === "processing") inspections = st.inspections.map((i) => i.id === refund.inspectionId ? {
				...i,
				refundStatus: "processing"
			} : i);
			else if (to === "failed") inspections = st.inspections.map((i) => i.id === refund.inspectionId ? {
				...i,
				refundStatus: "failed"
			} : i);
			const notifs = to === "refunded" ? [{
				id: nid("n"),
				recipientId: st.inspections.find((i) => i.id === refund.inspectionId)?.seekerId ?? "",
				type: "inspection_refund",
				title: "Refund completed (demo)",
				body: `₦${refund.amount.toLocaleString("en-NG")} marked refunded in demo. Not a real bank transfer.`,
				href: "/payments",
				read: false,
				createdAt: now()
			}].filter((n) => n.recipientId) : [];
			return {
				inspectionRefunds: st.inspectionRefunds.map((r) => r.id === refundId ? {
					...r,
					status: to,
					updatedAt: now()
				} : r),
				payments,
				inspections,
				notifications: [...notifs, ...st.notifications]
			};
		});
		return { ok: true };
	},
	markInspectionNotCompleted: (inspectionId) => {
		const user = get().currentUser();
		if (!user || user.role !== "admin") return {
			ok: false,
			error: "Admin simulation only."
		};
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return {
			ok: false,
			error: "Not found."
		};
		if (![
			"confirmed",
			"scheduled",
			"awaiting_property_authorization"
		].includes(ins.status)) return {
			ok: false,
			error: "Not eligible for missed-appointment simulation."
		};
		if (ins.scheduledAt && new Date(ins.scheduledAt).getTime() > Date.now()) return {
			ok: false,
			error: "Scheduled time has not passed yet."
		};
		set((st) => ({
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				status: "no_show",
				payoutStatus: "not_applicable"
			} : i),
			auditLogs: [{
				id: nid("al"),
				actorId: user.id,
				action: "SIMULATION markInspectionNotCompleted",
				target: inspectionId,
				reason: "missed_appointment_closed — policy unresolved",
				createdAt: now()
			}, ...st.auditLogs]
		}));
		get().startRefund(inspectionId, "missed_appointment_closed");
		return { ok: true };
	},
	toggleSave: (propertyId) => set((s) => ({ savedIds: s.savedIds.includes(propertyId) ? s.savedIds.filter((id) => id !== propertyId) : [...s.savedIds, propertyId] })),
	sendMessage: (conversationId, body, extras) => {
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
		const msg = {
			id: nid("m"),
			conversationId,
			senderId: user.id,
			body: body.trim() || (extras?.voiceUrl ? "Voice note" : extras?.attachments?.length ? "Attachment" : ""),
			createdAt: now(),
			flagged: Boolean(warned),
			warning: warned,
			attachments: extras?.attachments,
			voiceUrl: extras?.voiceUrl,
			voiceDurationSec: extras?.voiceDurationSec,
			status: "sent"
		};
		set({
			messages: [...s.messages, msg],
			conversations: s.conversations.map((c) => c.id === conversationId ? {
				...c,
				circumventionWarnings,
				restricted,
				updatedAt: now()
			} : c)
		});
		return {
			warned,
			blocked: restricted && circumventionWarnings >= 3
		};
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
	startRentalConversation: (propertyId) => {
		const s = get();
		const user = s.currentUser();
		const property = s.properties.find((p) => p.id === propertyId);
		if (!user || !property) return "";
		const other = property.agentId ?? property.landlordId;
		const existing = s.conversations.find((c) => c.context === "rental" && c.propertyId === propertyId && c.participantIds.includes(user.id) && c.participantIds.includes(other));
		if (existing) return existing.id;
		const conv = {
			id: nid("cv"),
			context: "rental",
			title: property.title,
			participantIds: [user.id, other],
			propertyId,
			circumventionWarnings: 0,
			restricted: false,
			updatedAt: now()
		};
		set({ conversations: [conv, ...s.conversations] });
		return conv.id;
	},
	startInspectionInquiry: (propertyId, inspectorId) => {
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
		const inspection = {
			id: nid("ins"),
			propertyId,
			seekerId: user.id,
			inspectorId,
			fee: 0,
			status: "requested",
			chatUnlocked: false,
			reportStatus: "not_submitted",
			payoutStatus: "not_applicable",
			propertyAuthorizationStatus: "not_required",
			createdAt: now()
		};
		set({
			inspections: [inspection, ...s.inspections],
			notifications: [{
				id: nid("n"),
				recipientId: inspectorId,
				type: "inspection_request",
				title: "New inspection request",
				body: `${user.displayName} requested an inspection. Send a quote with your fee and transport cost.`,
				href: `/inspector/inspections/${inspection.id}`,
				read: false,
				createdAt: now()
			}, ...s.notifications]
		});
		return {
			ok: true,
			inspectionId: inspection.id
		};
	},
	bookAndPayInspection: (_propertyId, _inspectorId) => {
		console.warn("[Fanecto] bookAndPayInspection is deprecated; use startInspectionInquiry + quote flow.");
		return "";
	},
	acceptInspection: (inspectionId) => {
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return;
		if (ins.status !== "awaiting_confirmation" && ins.status !== "paid") return;
		if (!get().payments.some((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled"))) return;
		const property = get().properties.find((p) => p.id === ins.propertyId);
		const notifyOwners = [property?.landlordId, property?.agentId].filter(Boolean);
		set((st) => ({
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				status: "awaiting_property_authorization",
				propertyAuthorizationStatus: "pending",
				scheduledAt: i.scheduledAt ?? now()
			} : i),
			notifications: [...notifyOwners.map((rid) => ({
				id: nid("n"),
				recipientId: rid,
				type: "inspection_update",
				title: "Access request",
				body: `Inspector accepted a paid visit for ${property?.title ?? "your listing"}. Approve access if you agree.`,
				href: "/landlord/inspections",
				read: false,
				createdAt: now()
			})), ...st.notifications]
		}));
	},
	declineInspection: (inspectionId) => {
		if (!get().inspections.find((i) => i.id === inspectionId)) return;
		set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId ? {
			...i,
			status: "declined",
			payoutStatus: "not_applicable"
		} : i) }));
		if (get().payments.some((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled"))) get().startRefund(inspectionId, "inspector_decline");
	},
	startRefund: (inspectionId, trigger) => {
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return {
			ok: false,
			error: "Inspection not found."
		};
		const payment = get().payments.find((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled"));
		const hasReport = ins.reportStatus === "ready";
		if (refundEligibleReason(ins, Boolean(payment), hasReport) !== "eligible" || !payment) {
			set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				refundStatus: "not_applicable"
			} : i) }));
			return {
				ok: false,
				error: "No refund is due for this inspection."
			};
		}
		const key = `refund-${inspectionId}-${payment.id}`;
		const existing = get().inspectionRefunds.find((r) => r.idempotencyKey === key && r.status !== "failed");
		if (existing) return {
			ok: true,
			refundId: existing.id
		};
		const refundId = nid("ref");
		const amount = payment.kind === "inspection" ? payment.amount : 0;
		const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;
		set((st) => ({
			inspectionRefunds: [{
				id: refundId,
				inspectionId,
				paymentId: payment.id,
				amount,
				status: "initiated",
				reason: trigger,
				createdAt: now(),
				updatedAt: now(),
				idempotencyKey: key
			}, ...st.inspectionRefunds],
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				refundStatus: "initiated",
				payoutStatus: "not_applicable"
			} : i),
			messages: convId ? [{
				id: nid("m"),
				conversationId: convId,
				senderId: "system",
				body: "Refund started (demo)",
				createdAt: now(),
				kind: "system"
			}, ...st.messages] : st.messages,
			notifications: [
				{
					id: nid("n"),
					recipientId: ins.seekerId,
					type: "inspection_refund",
					title: "Refund started (demo)",
					body: `A refund of ₦${amount.toLocaleString("en-NG")} has started (demo, not a real bank refund).`,
					href: "/payments",
					read: false,
					createdAt: now()
				},
				{
					id: nid("n"),
					recipientId: ins.inspectorId,
					type: "inspection_refund",
					title: "Student refund in progress",
					body: "This inspection was closed. Student refund is in progress (demo).",
					href: "/inspector/inspections",
					read: false,
					createdAt: now()
				},
				...st.notifications
			]
		}));
		return {
			ok: true,
			refundId
		};
	},
	approvePropertyAccess: (inspectionId) => {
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
		const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;
		set((st) => ({
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				status: "confirmed",
				propertyAuthorizationStatus: "approved",
				propertyAuthorizationAt: now(),
				propertyAuthorizationBy: user.id
			} : i),
			messages: convId ? [{
				id: nid("m"),
				conversationId: convId,
				senderId: user.id,
				body: "Access approved",
				createdAt: now(),
				kind: "system"
			}, ...st.messages] : st.messages,
			notifications: [
				{
					id: nid("n"),
					recipientId: ins.seekerId,
					type: "inspection_update",
					title: "Access approved",
					body: "Property access was approved. The inspection can proceed as scheduled.",
					href: convId ? `/messages?c=${convId}` : "/inspections",
					read: false,
					createdAt: now()
				},
				{
					id: nid("n"),
					recipientId: ins.inspectorId,
					type: "inspection_update",
					title: "Access approved",
					body: "Property access was approved. You may visit as scheduled.",
					href: "/inspector/inspections",
					read: false,
					createdAt: now()
				},
				...st.notifications
			]
		}));
		return { ok: true };
	},
	declinePropertyAccess: (inspectionId) => {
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
		const convId = get().conversations.find((cv) => cv.inspectionId === inspectionId)?.id;
		set((st) => ({
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				status: "access_declined",
				propertyAuthorizationStatus: "declined",
				propertyAuthorizationAt: now(),
				propertyAuthorizationBy: user.id,
				payoutStatus: "not_applicable"
			} : i),
			messages: convId ? [{
				id: nid("m"),
				conversationId: convId,
				senderId: user.id,
				body: "Access was refused",
				createdAt: now(),
				kind: "system"
			}, ...st.messages] : st.messages,
			notifications: [
				{
					id: nid("n"),
					recipientId: ins.seekerId,
					type: "inspection_update",
					title: "Access refused",
					body: "Access was refused. Your refund has started (demo).",
					href: "/payments",
					read: false,
					createdAt: now()
				},
				{
					id: nid("n"),
					recipientId: ins.inspectorId,
					type: "inspection_update",
					title: "Access refused",
					body: "Property access was declined for this inspection.",
					href: "/inspector/inspections",
					read: false,
					createdAt: now()
				},
				...st.notifications
			]
		}));
		get().startRefund(inspectionId, "access_declined");
		return { ok: true };
	},
	suggestInspectionTime: (inspectionId, iso) => set((st) => {
		const ins = st.inspections.find((i) => i.id === inspectionId);
		if (!ins) return st;
		return {
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				suggestedScheduledAt: iso,
				propertyAuthorizationStatus: "reschedule_suggested",
				status: "awaiting_property_authorization"
			} : i),
			notifications: [
				{
					id: nid("n"),
					recipientId: ins.inspectorId,
					type: "inspection_update",
					title: "Another time suggested",
					body: "The property owner suggested a different inspection time.",
					href: `/inspector/inspections/${inspectionId}`,
					read: false,
					createdAt: now()
				},
				{
					id: nid("n"),
					recipientId: ins.seekerId,
					type: "inspection_update",
					title: "Inspection time suggestion",
					body: "A different inspection time was suggested.",
					href: "/inspections",
					read: false,
					createdAt: now()
				},
				...st.notifications
			]
		};
	}),
	startInspection: (inspectionId) => set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId && (i.status === "confirmed" || i.status === "scheduled") ? {
		...i,
		status: "in_progress"
	} : i) })),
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
	completeInspection: (inspectionId, report) => {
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
				notifications: [
					{
						id: nid("n"),
						recipientId: ins.seekerId,
						type: "inspection_report",
						title: "Inspection report ready",
						body: "Your inspection report is available.",
						href: `/inspections?id=${inspectionId}&view=report`,
						read: false,
						createdAt: now()
					},
					{
						id: nid("n"),
						recipientId: ins.inspectorId,
						type: "inspection_payout",
						title: "Earnings eligible (demo)",
						body: "Report submitted. Your share is eligible for payout — not a bank transfer yet.",
						href: "/inspector/earnings",
						read: false,
						createdAt: now()
					},
					...st.notifications
				],
				...prompts !== nextPrompts ? { reviewPrompts: nextPrompts } : {}
			};
		});
		return { ok: true };
	},
	requestPayout: (inspectionId) => {
		const user = get().currentUser();
		if (!user || user.role !== "inspector") return {
			ok: false,
			error: "Inspectors only."
		};
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins || ins.inspectorId !== user.id) return {
			ok: false,
			error: "Not found."
		};
		if (ins.payoutStatus !== "eligible" && ins.reportStatus !== "ready") return {
			ok: false,
			error: "Earnings are not eligible yet."
		};
		if ([
			"cancelled",
			"access_declined",
			"declined",
			"no_show"
		].includes(ins.status)) return {
			ok: false,
			error: "No payout for a closed inspection."
		};
		if (ins.refundStatus && ins.refundStatus !== "not_applicable") return {
			ok: false,
			error: "No payout while a refund is in progress or completed."
		};
		const acct = get().payoutAccounts.find((a) => a.userId === user.id) ?? get().payoutAccounts.find((a) => a.id === user.payoutAccountId);
		if (!acct) return {
			ok: false,
			error: "Add payout details to receive eligible earnings."
		};
		const payment = get().payments.find((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled" || p.status === "settlement_pending"));
		if (!payment) return {
			ok: false,
			error: "No captured payment for this job."
		};
		const key = `payout-${inspectionId}`;
		if (get().payouts.find((p) => p.idempotencyKey === key && p.status !== "failed")) return {
			ok: false,
			error: "Payout already requested for this inspection."
		};
		const payoutId = nid("po");
		set((st) => ({
			payouts: [{
				id: payoutId,
				inspectionId,
				inspectorId: user.id,
				amount: payment.inspectorShare,
				payoutAccountId: acct.id,
				status: "processing",
				attempts: [{
					at: now(),
					status: "processing"
				}],
				idempotencyKey: key,
				createdAt: now(),
				updatedAt: now()
			}, ...st.payouts],
			inspections: st.inspections.map((i) => i.id === inspectionId ? {
				...i,
				payoutStatus: "processing"
			} : i),
			notifications: [{
				id: nid("n"),
				recipientId: user.id,
				type: "inspection_payout",
				title: "Payout processing (demo)",
				body: "Payout request submitted. Not a real bank transfer.",
				href: "/inspector/earnings",
				read: false,
				createdAt: now()
			}, ...st.notifications]
		}));
		return { ok: true };
	},
	advancePayout: (payoutId, to) => {
		const user = get().currentUser();
		if (!user || user.role !== "admin") return {
			ok: false,
			error: "Admin only (demo)."
		};
		const po = get().payouts.find((p) => p.id === payoutId);
		if (!po) return {
			ok: false,
			error: "Payout not found."
		};
		if (to === "paid" && po.status !== "processing") return {
			ok: false,
			error: "Only processing payouts can be marked paid."
		};
		if (to === "failed" && po.status !== "processing") return {
			ok: false,
			error: "Only processing payouts can be marked failed."
		};
		set((st) => ({
			payouts: st.payouts.map((p) => p.id === payoutId ? {
				...p,
				status: to,
				updatedAt: now(),
				attempts: [...p.attempts, {
					at: now(),
					status: to
				}]
			} : p),
			inspections: st.inspections.map((i) => i.id === po.inspectionId ? {
				...i,
				payoutStatus: to === "paid" ? "paid" : "failed"
			} : i),
			notifications: [{
				id: nid("n"),
				recipientId: po.inspectorId,
				type: "inspection_payout",
				title: to === "paid" ? "Payout paid (demo)" : "Payout failed (demo)",
				body: to === "paid" ? "Demo payout marked paid. Not a real bank transfer." : "Demo payout failed. You can retry from Earnings.",
				href: "/inspector/earnings",
				read: false,
				createdAt: now()
			}, ...st.notifications]
		}));
		return { ok: true };
	},
	rateInspection: (inspectionId, rating, comment) => {
		const user = get().currentUser();
		if (!user) return;
		if (rating < 1 || rating > 5) return;
		const ins = get().inspections.find((i) => i.id === inspectionId);
		if (!ins) return;
		if (!canRate(ins, user.id).ok) return;
		set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId ? {
			...i,
			clientRating: rating,
			ratingSubmitted: true,
			ratingComment: comment?.trim() || void 0
		} : i) }));
	},
	submitReview: (promptId, rating, text) => {
		const s = get();
		const prompt = s.reviewPrompts.find((p) => p.id === promptId);
		const user = s.currentUser();
		if (!prompt || !user) return;
		set({
			reviews: [{
				id: nid("rv"),
				reviewerId: user.id,
				targetUserId: prompt.targetUserId,
				targetRole: prompt.targetRole,
				interactionId: prompt.interactionId,
				interactionType: prompt.interactionType,
				rating,
				text,
				status: "visible",
				createdAt: now()
			}, ...s.reviews],
			reviewPrompts: s.reviewPrompts.filter((p) => p.id !== promptId),
			dismissedPrompts: [...s.dismissedPrompts, promptId]
		});
	},
	dismissPrompt: (promptId) => set((s) => ({ dismissedPrompts: [...s.dismissedPrompts, promptId] })),
	submitVerification: (userId) => set((s) => ({
		users: s.users.map((u) => u.id === userId ? {
			...u,
			verificationStatus: "pending"
		} : u),
		verifications: [{
			id: nid("ver"),
			userId,
			status: "pending",
			submittedAt: now(),
			hasIdOnFile: true,
			phoneOnFile: true
		}, ...s.verifications.filter((v) => v.userId !== userId)]
	})),
	saveListingDraft: (draft) => set({ listingDraft: draft }),
	publishListing: (input) => {
		const s = get();
		const user = s.currentUser();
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
		const row = {
			...input,
			id: nid("p"),
			status: "published",
			inspected: false,
			createdAt: now(),
			savedCount: 0,
			landlordId: user.role === "landlord" ? user.id : input.landlordId,
			agentId: user.role === "agent" ? user.id : input.agentId
		};
		set({
			properties: [row, ...s.properties],
			listingDraft: null
		});
		return {
			ok: true,
			id: row.id
		};
	},
	updatePropertyStatus: (id, status) => set((s) => ({ properties: s.properties.map((p) => p.id === id ? {
		...p,
		status
	} : p) })),
	updateAvailability: (propertyId, availableUnits, reason) => {
		const s = get();
		const user = s.currentUser();
		if (!user) return {
			ok: false,
			error: "Sign in first."
		};
		const prop = s.properties.find((p) => p.id === propertyId);
		if (!prop) return {
			ok: false,
			error: "Property not found."
		};
		const total = prop.totalUnits ?? 1;
		const next = Math.max(0, Math.min(total, Math.round(availableUnits)));
		const prev = prop.availableUnits ?? total;
		if (next === prev) return { ok: true };
		const entry = {
			id: nid("av"),
			propertyId,
			actorId: user.id,
			previousAvailable: prev,
			newAvailable: next,
			reason,
			createdAt: now()
		};
		set({
			properties: s.properties.map((p) => p.id === propertyId ? {
				...p,
				availableUnits: next
			} : p),
			availabilityChanges: [entry, ...s.availabilityChanges],
			auditLogs: [{
				id: nid("al"),
				actorId: user.id,
				action: `availability ${prev} → ${next}`,
				target: propertyId,
				reason,
				createdAt: now()
			}, ...s.auditLogs]
		});
		return { ok: true };
	},
	createPaymentRequest: (input) => {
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
		const property = s.properties.find((p) => p.id === input.propertyId);
		if (!property) return {
			ok: false,
			error: "Property not found."
		};
		const rent = Math.max(0, Math.round(input.annualRent));
		const fee = Math.round(rent * .05);
		const commission = input.agentCommission ? Math.round(input.agentCommission) : void 0;
		const total = rent + fee + (commission ?? 0);
		const row = {
			id: nid("pr"),
			propertyId: input.propertyId,
			conversationId: input.conversationId,
			fromUserId: user.id,
			toUserId: input.toUserId,
			periodStart: input.periodStart,
			periodEnd: input.periodEnd,
			annualRent: rent,
			fanectoFee: fee,
			agentCommission: commission,
			totalPayable: total,
			notes: input.notes,
			dueDate: input.dueDate,
			status: "awaiting_payment",
			createdAt: now()
		};
		const notif = {
			id: nid("n"),
			recipientId: input.toUserId,
			title: "Rental payment request",
			body: `${property.title} · ${row.totalPayable.toLocaleString("en-NG")} due`,
			type: "payment",
			href: "/payments",
			read: false,
			createdAt: now()
		};
		set({
			paymentRequests: [row, ...s.paymentRequests],
			notifications: [notif, ...s.notifications]
		});
		return {
			ok: true,
			id: row.id
		};
	},
	payPaymentRequest: (id) => {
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
		const property = s.properties.find((p) => p.id === req.propertyId);
		const payment = {
			id: nid("pay"),
			kind: "rental",
			propertyId: req.propertyId,
			payerId: user.id,
			landlordId: property?.landlordId ?? req.fromUserId,
			agentId: property?.agentId,
			grossRent: req.annualRent,
			fanectoFee: req.fanectoFee,
			status: "captured",
			createdAt: now(),
			reference: `FCT-RENT-${Math.floor(1e4 + Math.random() * 89999)}`
		};
		set({
			paymentRequests: s.paymentRequests.map((r) => r.id === id ? {
				...r,
				status: "paid",
				paidAt: now(),
				paymentId: payment.id
			} : r),
			payments: [payment, ...s.payments]
		});
		return { ok: true };
	},
	markNotificationsRead: (userId) => set((s) => ({ notifications: s.notifications.map((n) => n.recipientId === userId ? {
		...n,
		read: true
	} : n) })),
	fileReport: (report) => set((s) => ({ reports: [{
		...report,
		id: nid("rp"),
		createdAt: now(),
		status: "open"
	}, ...s.reports] })),
	adminSetVerification: (userId, status, reason) => set((s) => {
		const actor = s.sessionUserId ?? "u-adaeze";
		return {
			users: s.users.map((u) => u.id === userId ? {
				...u,
				verificationStatus: status
			} : u),
			verifications: s.verifications.map((v) => v.userId === userId ? {
				...v,
				status,
				reason,
				reviewedAt: now(),
				reviewerId: actor
			} : v),
			auditLogs: [{
				id: nid("au"),
				actorId: actor,
				action: `Verification ${status}`,
				target: userId,
				reason,
				createdAt: now()
			}, ...s.auditLogs]
		};
	}),
	adminToggleFanectoVerified: (userId, award, reason) => set((s) => ({
		users: s.users.map((u) => u.id === userId ? {
			...u,
			fanectoVerified: award
		} : u),
		auditLogs: [{
			id: nid("au"),
			actorId: s.sessionUserId ?? "u-adaeze",
			action: award ? "Awarded Fanecto Verified" : "Revoked Fanecto Verified",
			target: userId,
			reason,
			createdAt: now()
		}, ...s.auditLogs]
	})),
	adminSuspend: (userId, reason) => set((s) => ({
		users: s.users.map((u) => u.id === userId ? {
			...u,
			accountStatus: "suspended",
			verificationStatus: "suspended"
		} : u),
		suspensions: [{
			id: nid("sus"),
			targetUserId: userId,
			type: "suspended",
			reason,
			actorId: s.sessionUserId ?? "u-adaeze",
			startAt: now(),
			status: "active"
		}, ...s.suspensions],
		auditLogs: [{
			id: nid("au"),
			actorId: s.sessionUserId ?? "u-adaeze",
			action: "Suspended account",
			target: userId,
			reason,
			createdAt: now()
		}, ...s.auditLogs]
	})),
	adminLift: (userId) => set((s) => ({
		users: s.users.map((u) => u.id === userId ? {
			...u,
			accountStatus: "active"
		} : u),
		suspensions: s.suspensions.map((x) => x.targetUserId === userId && x.status === "active" ? {
			...x,
			status: "lifted"
		} : x)
	})),
	adminResolveReport: (id, resolution, status) => set((s) => ({ reports: s.reports.map((r) => r.id === id ? {
		...r,
		resolution,
		status
	} : r) })),
	adminHideReview: (id) => set((s) => ({ reviews: s.reviews.map((r) => r.id === id ? {
		...r,
		status: "hidden"
	} : r) })),
	settlePayment: (id) => set((s) => ({
		payments: s.payments.map((p) => p.id === id ? {
			...p,
			status: "settled",
			settledAt: now()
		} : p),
		inspections: s.inspections.map((i) => {
			const pay = s.payments.find((p) => p.id === id);
			if (pay && pay.kind === "inspection" && pay.inspectionId === i.id) return {
				...i,
				status: "settled"
			};
			return i;
		}),
		auditLogs: [{
			id: nid("au"),
			actorId: s.sessionUserId ?? "u-adaeze",
			action: "Marked settlement complete",
			target: id,
			createdAt: now()
		}, ...s.auditLogs]
	})),
	upsertAgreement: (agreement) => set((s) => {
		return { agreements: s.agreements.some((a) => a.id === agreement.id) ? s.agreements.map((a) => a.id === agreement.id ? agreement : a) : [agreement, ...s.agreements] };
	}),
	draftAgreement: (input) => {
		const user = get().currentUser();
		const id = nid("ag");
		const row = {
			...input,
			id,
			status: "sent",
			version: 1,
			landlordAccepted: user?.id === input.landlordId,
			agentAccepted: user?.id === input.agentId,
			createdAt: now(),
			history: [{
				at: now(),
				actorId: user?.id ?? "system",
				action: "Created and sent"
			}]
		};
		set((s) => ({
			agreements: [row, ...s.agreements],
			notifications: [{
				id: nid("n"),
				recipientId: user?.id === input.landlordId ? input.agentId : input.landlordId,
				type: "agreement",
				title: "Commission agreement sent",
				body: "Review terms. Both parties must accept before it becomes active. Fanecto records this; it does not settle the commission here.",
				href: user?.role === "landlord" ? "/agent/agreements" : "/landlord/agreements",
				read: false,
				createdAt: now()
			}, ...s.notifications]
		}));
		return id;
	},
	proposeAgreementChange: (id, userId, note, commissionValue) => set((s) => ({ agreements: s.agreements.map((a) => a.id === id ? {
		...a,
		commissionValue,
		status: "negotiating",
		landlordAccepted: a.landlordId === userId,
		agentAccepted: a.agentId === userId,
		version: (a.version ?? 1) + 1,
		history: [...a.history, {
			at: now(),
			actorId: userId,
			action: "Proposed a change",
			note
		}]
	} : a) })),
	acceptAgreement: (id, userId) => set((s) => ({ agreements: s.agreements.map((a) => {
		if (a.id !== id) return a;
		const landlordAccepted = a.landlordAccepted || a.landlordId === userId;
		const agentAccepted = a.agentAccepted || a.agentId === userId;
		const both = landlordAccepted && agentAccepted;
		return {
			...a,
			landlordAccepted,
			agentAccepted,
			status: both ? "active" : "accepted",
			version: both ? (a.version ?? 1) + 1 : a.version ?? 1,
			history: [...a.history, {
				at: now(),
				actorId: userId,
				action: both ? "Accepted — agreement became active" : "Accepted"
			}]
		};
	}) })),
	rejectAgreement: (id, userId, note) => set((s) => ({ agreements: s.agreements.map((a) => a.id === id ? {
		...a,
		status: "rejected",
		history: [...a.history, {
			at: now(),
			actorId: userId,
			action: "Rejected",
			note
		}]
	} : a) })),
	endAgreement: (id, userId) => set((s) => ({ agreements: s.agreements.map((a) => a.id === id ? {
		...a,
		status: "ended",
		history: [...a.history, {
			at: now(),
			actorId: userId,
			action: "Ended"
		}]
	} : a) })),
	revokeAuthorization: (id) => set((s) => ({
		authorizations: s.authorizations.map((a) => a.id === id ? {
			...a,
			status: "revoked"
		} : a),
		auditLogs: [{
			id: nid("au"),
			actorId: s.sessionUserId ?? "system",
			action: "Revoked agent authorisation",
			target: id,
			createdAt: now()
		}, ...s.auditLogs]
	})),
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
	scheduleInspection: (inspectionId, iso) => {
		set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId ? {
			...i,
			scheduledAt: iso,
			status: i.status === "confirmed" ? i.status : "scheduled"
		} : i) }));
	},
	setInspectionStatus: (inspectionId, status) => {
		set((st) => ({ inspections: st.inspections.map((i) => i.id === inspectionId ? {
			...i,
			status
		} : i) }));
	},
	payRent: (propertyId) => {
		const user = get().currentUser();
		if (!user) return {
			ok: false,
			error: "Not signed in."
		};
		const property = get().properties.find((p) => p.id === propertyId);
		if (!property) return {
			ok: false,
			error: "Property not found."
		};
		if ((property.availableUnits ?? 0) <= 0) return {
			ok: false,
			error: "This home is no longer available."
		};
		const fee = rentalFee(property.annualRent);
		const payId = nid("pay");
		const payment = {
			id: payId,
			kind: "rental",
			propertyId,
			payerId: user.id,
			landlordId: property.landlordId,
			agentId: property.agentId,
			grossRent: property.annualRent,
			fanectoFee: fee,
			status: "captured",
			createdAt: now(),
			reference: `FCT-RNT-${Math.floor(1e4 + Math.random() * 89999)}`
		};
		set((st) => ({
			payments: [payment, ...st.payments],
			properties: st.properties.map((p) => p.id === propertyId ? {
				...p,
				availableUnits: Math.max(0, (p.availableUnits ?? 0) - 1)
			} : p)
		}));
		return {
			ok: true,
			paymentId: payId
		};
	},
	createRoommateListing: (listing) => {
		const user = get().currentUser();
		if (!user) return "";
		const id = nid("rm");
		const row = {
			...listing,
			id,
			creatorId: user.id,
			status: "active",
			createdAt: now()
		};
		set((st) => ({ roommateListings: [row, ...st.roommateListings] }));
		return id;
	},
	payRoommateConnection: (listingId) => {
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
		const connId = nid("rc");
		const payId = nid("pay");
		const connection = {
			id: connId,
			listingId,
			seekerId: user.id,
			creatorId: listing.creatorId,
			fee: ROOMMATE_CONNECTION_FEE,
			paid: true,
			status: "pending",
			chatUnlocked: true,
			createdAt: now()
		};
		const payment = {
			id: payId,
			kind: "roommate",
			connectionId: connId,
			payerId: user.id,
			amount: ROOMMATE_CONNECTION_FEE,
			status: "captured",
			createdAt: now(),
			reference: `FCT-RM-${Math.floor(1e4 + Math.random() * 89999)}`
		};
		const conv = {
			id: nid("cv"),
			context: "roommate",
			title: listing.title,
			participantIds: [user.id, listing.creatorId],
			roommateListingId: listingId,
			circumventionWarnings: 0,
			restricted: false,
			updatedAt: now()
		};
		set((st) => ({
			roommateConnections: [connection, ...st.roommateConnections],
			payments: [payment, ...st.payments],
			conversations: [conv, ...st.conversations],
			notifications: [{
				id: nid("n"),
				recipientId: listing.creatorId,
				type: "roommate",
				title: "New roommate connection request",
				body: `${user.displayName} paid to connect about "${listing.title}".`,
				href: "/messages",
				read: false,
				createdAt: now()
			}, ...st.notifications]
		}));
		return { ok: true };
	},
	updateRoommateListing: (id, patch) => {
		set((st) => ({ roommateListings: st.roommateListings.map((l) => l.id === id ? {
			...l,
			...patch
		} : l) }));
	},
	setRoommateListingStatus: (id, status) => {
		set((st) => ({ roommateListings: st.roommateListings.map((l) => l.id === id ? {
			...l,
			status
		} : l) }));
	},
	acceptRoommateConnection: (connectionId) => {
		set((st) => ({ roommateConnections: st.roommateConnections.map((c) => c.id === connectionId ? {
			...c,
			status: "accepted",
			chatUnlocked: true
		} : c) }));
	},
	declineRoommateConnection: (connectionId) => {
		set((st) => ({ roommateConnections: st.roommateConnections.map((c) => c.id === connectionId ? {
			...c,
			status: "declined",
			chatUnlocked: false
		} : c) }));
	},
	resetDemo: () => set({
		...seed(),
		sessionUserId: get().sessionUserId
	})
}), {
	name: "fanecto-demo-v3",
	skipHydration: true,
	version: 1,
	migrate: () => ({
		sessionUserId: null,
		savedIds: [],
		dismissedPrompts: [],
		listingDraft: null,
		users: [],
		properties: [],
		inspections: [],
		payments: [],
		supportTickets: [],
		payoutAccounts: [],
		payoutConsents: [],
		inspectionQuotes: [],
		inspectionRefunds: [],
		payouts: [],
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
		verifications: []
	}),
	partialize: (s) => ({
		sessionUserId: s.sessionUserId,
		savedIds: s.savedIds,
		users: s.users,
		properties: s.properties,
		inspections: s.inspections,
		payments: s.payments,
		supportTickets: s.supportTickets,
		payoutAccounts: s.payoutAccounts.map((a) => ({
			...a,
			accountNumber: a.accountNumber.length > 4 ? `${"*".repeat(a.accountNumber.length - 4)}${a.accountNumber.slice(-4)}` : a.accountNumber
		})),
		payoutConsents: s.payoutConsents,
		inspectionQuotes: s.inspectionQuotes,
		inspectionRefunds: s.inspectionRefunds,
		payouts: s.payouts,
		roommateListings: s.roommateListings,
		roommateConnections: s.roommateConnections,
		agreements: s.agreements,
		authorizations: s.authorizations,
		conversations: s.conversations,
		messages: s.messages,
		reviews: s.reviews,
		reviewPrompts: s.reviewPrompts,
		notifications: s.notifications,
		reports: s.reports,
		suspensions: s.suspensions,
		auditLogs: s.auditLogs,
		verifications: s.verifications,
		dismissedPrompts: s.dismissedPrompts,
		listingDraft: s.listingDraft
	})
}), shallow);
function useCurrentFanectoUser() {
	return useFanecto((s) => s.users.find((u) => u.id === s.sessionUserId) ?? null);
}
//#endregion
export { paymentStatusLabel as A, verificationLabel as B, hasUsableSchedule as C, isDuplicateArea as D, inspectionStatusLabel as E, rentalTotal as F, resolveAvailability as I, useCurrentFanectoUser as L, propertyTypeLabel as M, relativeTime as N, isRoommateListingAvailableForConnection as O, rentalFee as P, useFanecto as R, hasActiveRoommateReservation as S, inspectionSplit as T, formatDate as _, HOSTEL_AMENITIES as a, formatSlot as b, ROLE_LABEL as c, agreementStatusLabel as d, bedsLabel as f, countSlots as g, countConfiguredDays as h, DAY_SHORT as i, propertyStatusLabel as j, normalizeAreaName as k, ROOMMATE_CONNECTION_FEE as l, canOpenAvailability as m, DAY_KEYS as n, PROPERTY_TYPES as o, canAccessRoommateChat as p, DAY_LABELS as r, ROLE_HOME as s, AMENITIES as t, SCHOOLS as u, formatDateTime as v, initials as w, getActiveRoommateConnection as x, formatNaira as y, validateSlot as z };
