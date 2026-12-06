import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser, R as useFanecto, _ as formatDate, y as formatNaira } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as RoleGate } from "./role-gate-B0pJdqln.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { n as sumInspectorShare, t as selectInspectorEarnings } from "./inspection-earnings-BM9w_gAu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payouts-B-n12SwD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Common Nigerian banks for mock payout setup — not a live directory. */
var NIGERIAN_BANKS = [
	"Access Bank",
	"Citibank Nigeria",
	"Ecobank Nigeria",
	"Fidelity Bank",
	"First Bank of Nigeria",
	"First City Monument Bank (FCMB)",
	"Globus Bank",
	"Guaranty Trust Bank (GTBank)",
	"Heritage Bank",
	"Jaiz Bank",
	"Keystone Bank",
	"Kuda Bank",
	"OPay",
	"PalmPay",
	"Polaris Bank",
	"Providus Bank",
	"Stanbic IBTC Bank",
	"Standard Chartered Bank",
	"Sterling Bank",
	"Union Bank of Nigeria",
	"United Bank for Africa (UBA)",
	"Unity Bank",
	"Wema Bank",
	"Zenith Bank"
];
function maskAccountNumber(acct) {
	const d = acct.replace(/\D/g, "");
	if (d.length < 4) return "****";
	return `${"•".repeat(Math.max(0, d.length - 4))}${d.slice(-4)}`;
}
function isValidNuban(acct) {
	return acct.replace(/\D/g, "").length === 10;
}
function PayoutsPage() {
	const user = useCurrentFanectoUser();
	const account = useFanecto((s) => s.payoutAccounts.filter((a) => a.userId === user?.id))[0];
	const savePayoutAccount = useFanecto((s) => s.savePayoutAccount);
	useFanecto((s) => s.requestPayout);
	const payouts = useFanecto((s) => s.payouts.filter((p) => p.inspectorId === user?.id));
	const earnings = useFanecto((s) => {
		if (!user) return {
			eligible: 0,
			pending: 0,
			paid: 0,
			processing: 0
		};
		const rows = selectInspectorEarnings({
			inspections: s.inspections,
			payments: s.payments,
			inspectionQuotes: s.inspectionQuotes,
			payouts: s.payouts,
			properties: s.properties
		}, user.id);
		return {
			eligible: sumInspectorShare(rows, ["eligible"]),
			pending: sumInspectorShare(rows, ["pending"]),
			paid: sumInspectorShare(rows, ["paid"]),
			processing: sumInspectorShare(rows, ["processing"])
		};
	});
	const [editing, setEditing] = (0, import_react.useState)(!account);
	const [bank, setBank] = (0, import_react.useState)(account?.bankName ?? "");
	const [bankQuery, setBankQuery] = (0, import_react.useState)("");
	const [acct, setAcct] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)(account?.accountName ?? "");
	const [consent, setConsent] = (0, import_react.useState)(false);
	const banks = (0, import_react.useMemo)(() => {
		const q = bankQuery.trim().toLowerCase();
		if (!q) return NIGERIAN_BANKS;
		return NIGERIAN_BANKS.filter((b) => b.toLowerCase().includes(q));
	}, [bankQuery]);
	if (!user) return null;
	const statusLabel = !account ? "Not added" : account.status === "verified" ? "Verified (demo)" : account.status === "ready_for_review" ? "Saved · demo review" : account.status === "awaiting_confirmation" ? "Pending confirmation" : account.status === "action_required" ? "Action required" : account.status;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-8 pb-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Payouts",
				title: "Bank account & payouts",
				description: "Add where Fanecto should send your 80% share after a report is submitted. It is stored on this device only — not a real bank transfer or BVN check."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyTile, {
						label: "Eligible",
						value: formatNaira(earnings.eligible),
						hint: "Report submitted"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyTile, {
						label: "Processing",
						value: formatNaira(earnings.processing),
						hint: "Payout requested"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyTile, {
						label: "Paid out",
						value: formatNaira(earnings.paid),
						hint: "Demo completed"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-card p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-medium",
						children: "Payout account"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: ["Status: ", statusLabel]
					})] }), account && !editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setEditing(true),
						children: "Edit account"
					}) : null]
				}), account && !editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-2 rounded-xl bg-secondary/40 px-4 py-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Bank · "
						}), account.bankName] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Account · "
						}), maskAccountNumber(account.accountNumber)] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Name · "
						}), account.accountName] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Demo only. Name lookup is simulated. Never share real credentials in this prototype."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 space-y-4",
					onSubmit: (e) => {
						e.preventDefault();
						if (!consent) {
							toast.error("Confirm you understand this is a demo payout setup");
							return;
						}
						if (!isValidNuban(acct) && editing) {
							if (!account || acct.replace(/\D/g, "").length > 0) {
								if (!isValidNuban(acct)) {
									toast.error("Enter a 10-digit Nigerian account number");
									return;
								}
							}
						}
						const number = acct.replace(/\D/g, "") || account?.accountNumber || "";
						if (!isValidNuban(number)) {
							toast.error("Enter a 10-digit Nigerian account number");
							return;
						}
						const res = savePayoutAccount({
							bankName: bank,
							accountNumber: number,
							accountName: name,
							consentText: "I confirm these details are for Fanecto demo payout simulation only and do not constitute real bank verification.",
							resolvedAccountName: name.trim()
						});
						if (!res.ok) toast.error(res.error ?? "Could not save");
						else {
							toast.success("Payout account saved (demo — not bank-verified)");
							setEditing(false);
							setAcct("");
						}
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bank" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								placeholder: "Search banks…",
								value: bankQuery || bank,
								onChange: (e) => {
									setBankQuery(e.target.value);
									setBank(e.target.value);
								},
								list: "fanecto-banks"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "fanecto-banks",
								children: banks.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: b }, b))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "nuban",
							children: "Account number (10 digits)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "nuban",
							className: "mt-1.5",
							inputMode: "numeric",
							maxLength: 10,
							value: acct,
							onChange: (e) => setAcct(e.target.value.replace(/\D/g, "").slice(0, 10)),
							placeholder: account ? maskAccountNumber(account.accountNumber) : "0123456789"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "aname",
								children: "Account name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "aname",
								className: "mt-1.5",
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "As it appears at the bank"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "In production this would be resolved by a payment provider. Here you enter it for the demo."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-start gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "mt-1",
								checked: consent,
								onChange: (e) => setConsent(e.target.checked)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"I understand this is a ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "demo" }),
								" payout destination for Fanecto mock workflows, not a real bank transfer setup."
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								children: "Save payout account"
							}), account ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => setEditing(false),
								children: "Cancel"
							}) : null]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-medium",
						children: "Payout history"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inspector/earnings",
							children: "Open earnings"
						})
					})]
				}), payouts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground",
					children: "No payout records yet. Eligible earnings appear after you submit an inspection report. Requesting a payout here remains a demo action — no money moves."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: payouts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium tabular-nums",
							children: formatNaira(p.amount)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								formatDate(p.createdAt),
								" · ",
								p.status,
								account ? ` · ${maskAccountNumber(account.accountNumber)}` : ""
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs capitalize text-muted-foreground",
							children: p.status
						})]
					}, p.id))
				})]
			})
		]
	});
}
function MoneyTile({ label, value, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-border bg-card px-4 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 font-display text-xl tabular-nums sm:text-2xl",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-[11px] text-muted-foreground",
				children: hint
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["inspector"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutsPage, {})
});
//#endregion
export { SplitComponent as component };
