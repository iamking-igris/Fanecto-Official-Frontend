import { m as formatNaira } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { E as Lock } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inspection-status-banners-z1ZacC3Q.js
var import_jsx_runtime = require_jsx_runtime();
function LockedChatBanner({ role, hasQuote, className }) {
	let second = "Chat opens after payment.";
	if (role === "student") second = hasQuote ? "Accept and pay to unlock chat." : "Waiting for the inspector's price.";
	else if (role === "inspector") second = "Chat opens when the student pays.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex items-start gap-2 rounded-xl border border-border bg-secondary/50 px-3 py-2.5 text-sm", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
			className: "mt-0.5 size-4 shrink-0 text-muted-foreground",
			"aria-hidden": true
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-medium",
			children: "Chat opens after payment."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: second
		})] })]
	});
}
function resolveFundsState(inspection) {
	if (inspection.refundStatus === "refunded") return "refunded";
	if (inspection.refundStatus === "initiated" || inspection.refundStatus === "processing" || inspection.refundStatus === "eligible") return "refund_pending";
	if ([
		"cancelled",
		"access_declined",
		"declined",
		"no_show"
	].includes(inspection.status)) {
		if (inspection.paidAt) return "refund_pending";
		return "not_paid";
	}
	if ([
		"completed",
		"report_ready",
		"settlement_pending",
		"settled"
	].includes(inspection.status)) {
		if (inspection.payoutStatus === "paid" || inspection.status === "settled") return "released";
		if (inspection.paidAt) return "held";
	}
	if (inspection.paidAt) return "held";
	return "not_paid";
}
function FundsStatusBanner({ inspection, role, className }) {
	const state = resolveFundsState(inspection);
	const amount = inspection.fee || 0;
	const inspectorShare = Math.round(amount * .8);
	let text = "";
	if (role === "admin") {
		if (state === "not_paid") text = "Not paid";
		else if (state === "held") text = `Held · ${formatNaira(amount)}`;
		else if (state === "released") text = `Released · ${formatNaira(amount)}`;
		else if (state === "refund_pending") text = `Refund pending · ${formatNaira(amount)}`;
		else text = `Refunded · ${formatNaira(amount)}`;
	} else if (role === "student") {
		if (state === "not_paid") text = "No payment yet.";
		else if (state === "held") text = `Your ${formatNaira(amount)} is held safely until the inspection is completed.`;
		else if (state === "released") text = "Inspection completed. Payment released.";
		else if (state === "refund_pending") text = `Refund of ${formatNaira(amount)} is on its way.`;
		else text = `${formatNaira(amount)} refunded in full.`;
	} else if (state === "not_paid") text = "Waiting for payment.";
	else if (state === "held") text = `${formatNaira(amount)} is held. You get paid once the inspection is completed.`;
	else if (state === "released") text = `Paid out: ${formatNaira(inspectorShare)} (your 80%).`;
	else if (state === "refund_pending") text = "Cancelled. No payout for this job.";
	else text = "Cancelled. Refunded to student.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("rounded-xl border px-3 py-2.5 text-sm", state === "held" ? "bg-amber-50 text-amber-950 border-amber-200" : state === "released" ? "bg-emerald-50 text-emerald-900 border-emerald-200" : state === "refund_pending" || state === "refunded" ? "bg-secondary text-foreground border-border" : "bg-secondary/50 text-muted-foreground border-border", className),
		children: text
	});
}
//#endregion
export { LockedChatBanner as n, FundsStatusBanner as t };
