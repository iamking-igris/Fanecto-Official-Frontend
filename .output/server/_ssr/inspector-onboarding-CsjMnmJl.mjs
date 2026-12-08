import { c as hasUsableSchedule, d as resolveAvailability } from "./inspector-availability-BiDXdi-6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inspector-onboarding-CsjMnmJl.js
function isProfileComplete(user) {
	const bio = (user.bio ?? "").trim();
	return Boolean(user.firstName?.trim() && user.lastName?.trim() && bio.length >= 20);
}
function hasFeeRange(user) {
	return typeof user.feeRangeMin === "number" && typeof user.feeRangeMax === "number" && user.feeRangeMin > 0 && user.feeRangeMax >= user.feeRangeMin;
}
function validateFeeRange(minStr, maxStr) {
	const minEmpty = !minStr.trim();
	const maxEmpty = !maxStr.trim();
	if (minEmpty && maxEmpty) return { ok: true };
	if (minEmpty || maxEmpty) return {
		ok: false,
		error: "Enter both minimum and maximum, or leave both blank."
	};
	const min = Number(minStr.replace(/,/g, ""));
	const max = Number(maxStr.replace(/,/g, ""));
	if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isInteger(min) || !Number.isInteger(max)) return {
		ok: false,
		error: "Fees must be whole naira amounts."
	};
	if (min <= 0 || max <= 0) return {
		ok: false,
		error: "Fees must be greater than zero."
	};
	if (max < min) return {
		ok: false,
		error: "Maximum must be greater than or equal to minimum."
	};
	return {
		ok: true,
		min,
		max
	};
}
function formatFeeRange(user) {
	if (!hasFeeRange(user)) return null;
	const fmt = (n) => new Intl.NumberFormat("en-NG", {
		style: "currency",
		currency: "NGN",
		maximumFractionDigits: 0
	}).format(n);
	return `${fmt(user.feeRangeMin)}–${fmt(user.feeRangeMax)}`;
}
function identityStatus(user) {
	if (user.verificationStatus === "verified") return "approved";
	if (user.verificationStatus === "rejected") return "action_required";
	if (user.verificationStatus === "pending" || user.identitySubmittedAt) return "submitted";
	return "not_started";
}
function availabilityConfigured(user) {
	const cfg = resolveAvailability(user);
	return hasUsableSchedule(cfg.week) && cfg.serviceAreas.length > 0;
}
function availabilityOpen(user) {
	const cfg = resolveAvailability(user);
	return cfg.status === "open" && hasUsableSchedule(cfg.week) && cfg.serviceAreas.length > 0;
}
/** Legacy helper used by dashboard — maps to derived steps. */
function hasPayoutAccount(user, payoutAccounts) {
	return payoutAccounts.some((a) => a.userId === user.id && (a.status === "verified" || a.status === "ready_for_review" || a.status === "awaiting_confirmation"));
}
function deriveOnboardingSteps(user, payoutAccounts = []) {
	const idStatus = identityStatus(user);
	const profileDone = isProfileComplete(user);
	const feeDone = hasFeeRange(user);
	const availDone = availabilityConfigured(user);
	const payoutDone = hasPayoutAccount(user, payoutAccounts);
	const tourDone = Boolean(user.tourCompleted);
	return [
		{
			id: "identity",
			label: "Verify your identity",
			status: idStatus,
			required: true,
			href: "/settings/verification"
		},
		{
			id: "profile",
			label: "Complete your inspector profile",
			status: profileDone ? "complete" : "not_started",
			required: true,
			href: "/inspector/profile"
		},
		{
			id: "fee_range",
			label: "Optional public fee range",
			status: feeDone ? "complete" : "optional",
			required: false,
			href: "/inspector/profile#pricing"
		},
		{
			id: "availability",
			label: "Working hours & service areas",
			status: availDone ? "complete" : "not_started",
			required: true,
			href: "/inspector/availability"
		},
		{
			id: "payout",
			label: "Bank account for payouts",
			status: payoutDone ? "complete" : "not_started",
			required: true,
			href: "/inspector/payouts"
		},
		{
			id: "tour",
			label: "Explore your dashboard",
			status: tourDone ? "complete" : "optional",
			required: false,
			href: "/inspector/dashboard"
		}
	];
}
function requiredOnboardingComplete(user, payoutAccounts = []) {
	const id = identityStatus(user);
	return (id === "submitted" || id === "approved") && isProfileComplete(user) && availabilityConfigured(user) && hasPayoutAccount(user, payoutAccounts);
}
function getInspectorOnboarding(user, payoutAccounts = [], _includePayout = true) {
	const steps = deriveOnboardingSteps(user, payoutAccounts);
	const required = steps.filter((s) => s.required);
	const done = required.filter((s) => s.status === "complete" || s.status === "submitted" || s.status === "approved");
	const complete = requiredOnboardingComplete(user, payoutAccounts);
	return {
		steps,
		complete,
		progress: required.length ? Math.round(done.length / required.length * 100) : 100,
		showCard: !user.onboardingCardDismissed && !user.onboardingGuideDismissed && !complete
	};
}
//#endregion
export { validateFeeRange as a, identityStatus as i, formatFeeRange as n, getInspectorOnboarding as r, availabilityOpen as t };
