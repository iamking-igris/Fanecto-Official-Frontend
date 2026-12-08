import { E as propertyStatusLabel, I as verificationLabel, T as paymentStatusLabel, b as inspectionStatusLabel, c as agreementStatusLabel } from "./store-CG2WkcED.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Badge } from "./badge-DHyGGw-6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/status-pill-ARb55Gk4.js
var import_jsx_runtime = require_jsx_runtime();
var tone = (s) => {
	if ([
		"verified",
		"published",
		"active",
		"settled",
		"captured",
		"completed",
		"report_ready",
		"paid",
		"connected",
		"confirmed",
		"scheduled"
	].includes(s)) return "success";
	if ([
		"pending",
		"processing",
		"settlement_pending",
		"negotiating",
		"in_progress",
		"payment_pending",
		"awaiting_confirmation",
		"awaiting_property_authorization",
		"paid"
	].includes(s)) return "warning";
	if ([
		"rejected",
		"suspended",
		"failed",
		"disputed",
		"cancelled",
		"restricted",
		"declined",
		"access_declined"
	].includes(s)) return "danger";
	if ([
		"rented",
		"unavailable",
		"ended",
		"archived"
	].includes(s)) return "outline";
	return "secondary";
};
function StatusPill({ children, status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: tone(status),
		children
	});
}
function PaymentPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, {
		status,
		children: paymentStatusLabel(status)
	});
}
function InspectionPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, {
		status,
		children: inspectionStatusLabel(status)
	});
}
function VerificationPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, {
		status,
		children: verificationLabel(status)
	});
}
function PropertyPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, {
		status,
		children: propertyStatusLabel(status)
	});
}
function AgreementPill({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, {
		status,
		children: agreementStatusLabel(status)
	});
}
//#endregion
export { VerificationPill as a, PropertyPill as i, InspectionPill as n, PaymentPill as r, AgreementPill as t };
