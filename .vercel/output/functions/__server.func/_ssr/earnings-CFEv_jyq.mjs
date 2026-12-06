import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, f as formatDate, m as formatNaira } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { i as StatCard } from "./kit-DODN4fT_.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
import { n as sumInspectorShare, t as selectInspectorEarnings } from "./inspection-earnings-BM9w_gAu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/earnings-CFEv_jyq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const inspections = useFanecto((s) => s.inspections);
	const payments = useFanecto((s) => s.payments);
	const quotes = useFanecto((s) => s.inspectionQuotes);
	const payouts = useFanecto((s) => s.payouts);
	const properties = useFanecto((s) => s.properties);
	const requestPayout = useFanecto((s) => s.requestPayout);
	const hasAccount = useFanecto((s) => Boolean(user && s.payoutAccounts.some((a) => a.userId === user.id)));
	const rows = (0, import_react.useMemo)(() => {
		if (!user) return [];
		return selectInspectorEarnings({
			inspections,
			payments,
			inspectionQuotes: quotes,
			payouts,
			properties
		}, user.id);
	}, [
		user,
		inspections,
		payments,
		quotes,
		payouts,
		properties
	]);
	const [tab, setTab] = (0, import_react.useState)("all");
	const visible = tab === "all" ? rows.filter((r) => r.bucket !== "excluded") : rows.filter((r) => r.bucket === tab);
	const eligibleTotal = sumInspectorShare(rows, ["eligible"]);
	const processingTotal = sumInspectorShare(rows, ["processing"]);
	const paidTotal = sumInspectorShare(rows, ["paid"]);
	const failedTotal = sumInspectorShare(rows, ["failed"]);
	const pendingTotal = sumInspectorShare(rows, ["pending"]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Money",
				title: "Earnings",
				description: "Eligible means your report is submitted. It isn't a bank transfer."
			}),
			!hasAccount ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950",
				children: [
					"Add payout details to receive eligible earnings.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/inspector/payouts",
						className: "font-medium underline underline-offset-2",
						children: "Add payout account"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Eligible",
						value: formatNaira(eligibleTotal)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Processing",
						value: formatNaira(processingTotal)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Paid out",
						value: formatNaira(paidTotal)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Needs attention",
						value: formatNaira(failedTotal)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: ["Pending (awaiting report): ", formatNaira(pendingTotal)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1.5",
				children: [
					["all", "All"],
					["pending", "Pending"],
					["eligible", "Eligible"],
					["processing", "Processing"],
					["paid", "Paid"],
					["failed", "Failed"]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(id),
					className: cn("rounded-full px-3 py-1.5 text-xs font-medium", tab === id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"),
					children: label
				}, id))
			}),
			visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "Nothing in this bucket yet.",
				body: "Eligible jobs appear after you submit a report."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: visible.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "surface space-y-2 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: r.propertyTitle
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									formatDate(r.date),
									" · ",
									r.reference,
									" · ",
									r.bucket
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold tabular-nums",
								children: formatNaira(r.inspectorShare)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
							className: "text-xs text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "cursor-pointer",
								children: "Breakdown"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 space-y-0.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Total paid by client: ", formatNaira(r.totalPayable)] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Fanecto 20%: ", formatNaira(r.fanectoShare)] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Your 80%: ", formatNaira(r.inspectorShare)] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: r.feeBasisNote })
								]
							})]
						}),
						r.bucket === "eligible" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: async () => {
								const res = await requestPayout(r.inspectionId);
								if (!res.ok) toast.error(res.error ?? "Could not request payout.");
								else toast.success("Payout requested.");
							},
							children: "Request payout"
						}) : null,
						r.bucket === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: async () => {
								const res = await requestPayout(r.inspectionId);
								if (!res.ok) toast.error(res.error ?? "Could not retry payout.");
								else toast.message("Retry submitted.");
							},
							children: "Retry payout"
						}) : null
					]
				}, r.inspectionId))
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["inspector"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
