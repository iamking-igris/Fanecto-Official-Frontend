import { t as cn } from "./utils-C_uf36nf.mjs";
import { y as formatNaira } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as PaymentPendingNotice } from "./payment-pending-D9PvBmmk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/checkout-panel-DI6sZV78.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Checkout / fee-summary panel.
*
* This replaces the old `MockPay` component (D10): the fee breakdown, total
* and disclaimer are preserved exactly, but submission is disabled with an
* explicit pending message because no genuine payment integration exists yet.
* Nothing here captures money, simulates a provider response or reports a
* success that did not happen.
*/
function CheckoutPanel({ title, lines, total, disclaimer, cta = "Pay with Fanecto" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-4 space-y-2 text-sm",
				children: [lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: cn(l.muted && "text-muted-foreground"),
						children: l.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tabular-nums",
						children: formatNaira(l.value)
					})]
				}, l.label)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between border-t border-border pt-2 font-semibold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "tabular-nums",
						children: formatNaira(total)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-muted-foreground",
				children: disclaimer
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPendingNotice, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "w-full",
					disabled: true,
					children: cta
				})]
			})
		]
	});
}
//#endregion
export { CheckoutPanel as t };
