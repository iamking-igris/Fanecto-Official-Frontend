import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as endpointStatus } from "./contracts-D29mIISt.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-pending-D9PvBmmk.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Payment integration gate (D10).
*
* A payment only becomes submittable once the corresponding backend operation
* is actually agreed AND implemented. Until then every checkout surface in the
* app renders `PaymentPendingNotice` and disables its pay button — the app
* never captures money, never fakes a success and never invents a provider.
*
* Flip a status in `src/api/contracts.ts` only when the real contract exists.
*/
function isPaymentIntegrationReady() {
	return endpointStatus("payments.rent.pay") === "agreed" && endpointStatus("payments.request.pay") === "agreed";
}
function PaymentPendingNotice({ compact = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: `rounded-lg border border-dashed border-border bg-card/60 text-sm text-muted-foreground ${compact ? "px-3 py-2" : "px-4 py-3"}`,
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-medium text-foreground",
				children: "Payment integration pending."
			}),
			" ",
			"Checkout is disabled until a genuine payment provider is connected to the backend. No money can be moved from this screen."
		]
	});
}
//#endregion
export { isPaymentIntegrationReady as n, PaymentPendingNotice as t };
