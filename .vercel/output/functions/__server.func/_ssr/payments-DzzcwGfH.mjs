import { F as useFanecto, m as formatNaira } from "./store-CG2WkcED.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { r as PaymentPill } from "./status-pill-ARb55Gk4.mjs";
import { t as RoleGate } from "./role-gate-DAI3xFie.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments-DzzcwGfH.js
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const payments = useFanecto((s) => s.payments);
	const refunds = useFanecto((s) => s.inspectionRefunds);
	const settlePayment = useFanecto((s) => s.settlePayment);
	const advanceRefund = useFanecto((s) => s.advanceRefund);
	const payouts = useFanecto((s) => s.payouts);
	const advancePayout = useFanecto((s) => s.advancePayout);
	const markInspectionNotCompleted = useFanecto((s) => s.markInspectionNotCompleted);
	const missedCandidates = useFanecto((s) => s.inspections).filter((i) => [
		"confirmed",
		"scheduled",
		"awaiting_property_authorization"
	].includes(i.status) && i.scheduledAt && new Date(i.scheduledAt).getTime() < Date.now());
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				invert: true,
				kicker: "Money",
				title: "Payments",
				description: "Settlement pending means funds are staged — 20/80 on inspections, 5% on rent — not legal escrow."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2",
				children: payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium capitalize",
							children: [
								p.kind,
								" · ",
								p.reference
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-ops-foreground/50",
							children: [p.kind === "rental" ? `${formatNaira(p.grossRent)} + fee ${formatNaira(p.fanectoFee)}` : formatNaira(p.amount), p.status === "refunded" ? " · refunded" : ""]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPill, { status: p.status }), p.status === "settlement_pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: async () => {
								const res = await settlePayment(p.id);
								if (!res.ok) toast.error(res.error);
								else toast.success("Marked settled");
							},
							children: "Mark settled"
						}) : null]
					})]
				}, p.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "Refunds"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Refund status is managed by the backend and payment provider. Manual advancement is not supported yet."
				})] }), refunds.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No refund records yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: refunds.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								formatNaira(r.amount),
								" · ",
								r.status.replace(/_/g, " ")
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-ops-foreground/50",
							children: [
								r.id,
								" · ",
								r.reason,
								" · inspection ",
								r.inspectionId
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								r.status === "initiated" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: async () => {
										const res = await advanceRefund(r.id, "processing");
										if (!res.ok) toast.error(res.error);
										else toast.message("Refund processing");
									},
									children: "Mark processing"
								}) : null,
								r.status === "processing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: async () => {
										const res = await advanceRefund(r.id, "refunded");
										if (!res.ok) toast.error(res.error);
										else toast.success("Refunded");
									},
									children: "Mark refunded"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: async () => {
										const res = await advanceRefund(r.id, "failed");
										if (!res.ok) toast.error(res.error);
										else toast.message("Marked failed");
									},
									children: "Mark failed"
								})] }) : null,
								r.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: async () => {
										const res = await advanceRefund(r.id, "processing");
										if (!res.ok) toast.error(res.error);
										else toast.message("Retry processing");
									},
									children: "Retry"
								}) : null
							]
						})]
					}, r.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "Payouts"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Simulation: real payouts need a banking provider."
				})] }), payouts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No payout records yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: payouts.map((po) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-medium",
							children: [
								formatNaira(po.amount),
								" · ",
								po.status
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-ops-foreground/50",
							children: [
								po.id,
								" · inspection ",
								po.inspectionId
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-2",
							children: po.status === "processing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: async () => {
									const res = await advancePayout(po.id, "paid");
									if (!res.ok) toast.error(res.error);
									else toast.success("Marked paid");
								},
								children: "Mark paid"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: async () => {
									const res = await advancePayout(po.id, "failed");
									if (!res.ok) toast.error(res.error);
									else toast.message("Marked failed");
								},
								children: "Mark failed"
							})] }) : null
						})]
					}, po.id))
				})]
			}),
			missedCandidates.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "Missed appointment"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Marking an inspection as not completed is not supported by the backend yet — no changes are made."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: missedCandidates.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface-ops flex flex-wrap items-center justify-between gap-3 p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: i.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: async () => {
								const res = await markInspectionNotCompleted(i.id);
								if (!res.ok) toast.error(res.error);
								else toast.message("Marked not completed");
							},
							children: "Mark as not completed"
						})]
					}, i.id))
				})]
			}) : null
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
