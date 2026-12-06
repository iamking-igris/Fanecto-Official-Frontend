import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, f as formatDate, m as formatNaira } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { g as Search } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { n as isPaymentIntegrationReady, t as PaymentPendingNotice } from "./payment-pending-CPBtZNns.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { r as PaymentPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments-BTPM9nzv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Provisional rent countdown thresholds — awaiting owner approval.
* RENT_COUNTDOWN_THRESHOLDS = { yellowDays: 14, redDays: 3 }
*/
var RENT_COUNTDOWN_THRESHOLDS = {
	yellowDays: 14,
	redDays: 3
};
function daysUntil(dueIso, now = Date.now()) {
	const due = new Date(dueIso);
	const dueDay = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
	const n = new Date(now);
	const nowDay = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
	return Math.round((dueDay - nowDay) / 864e5);
}
function countdownLabel(days) {
	const { yellowDays, redDays } = RENT_COUNTDOWN_THRESHOLDS;
	if (days > yellowDays) return {
		text: `Due in ${days} days`,
		tone: "green"
	};
	if (days > redDays) return {
		text: `Due in ${days} days`,
		tone: "yellow"
	};
	if (days > 0) return {
		text: `Due in ${days} day${days === 1 ? "" : "s"}`,
		tone: "red"
	};
	if (days === 0) return {
		text: "Due today",
		tone: "red"
	};
	return {
		text: `Overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`,
		tone: "red"
	};
}
function PaymentsRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentsPage, {})
	});
}
function amountOf(p) {
	if (p.kind === "rental") return (p.grossRent ?? 0) + (p.fanectoFee ?? 0);
	return p.amount ?? 0;
}
function typeLabel(kind) {
	if (kind === "rental") return "Rent";
	if (kind === "inspection") return "Inspection";
	if (kind === "roommate") return "Roommate";
	return kind;
}
function PaymentsPage() {
	const user = useCurrentFanectoUser();
	const payments = useFanecto((s) => s.payments.filter((p) => "payerId" in p && p.payerId === user?.id));
	const requests = useFanecto((s) => s.paymentRequests.filter((r) => r.toUserId === user?.id && r.status === "awaiting_payment"));
	const properties = useFanecto((s) => s.properties);
	const users = useFanecto((s) => s.users);
	const tenancies = useFanecto((s) => s.tenancies.filter((t) => t.tenantId === user?.id && t.status === "active"));
	const rentObligations = useFanecto((s) => s.rentObligations);
	const startRentalConversation = useFanecto((s) => s.startRentalConversation);
	useFanecto((s) => s.inspectionRefunds);
	const inspectionQuotesOpen = useFanecto((s) => s.inspectionQuotes.filter((q) => q.studentId === user?.id && (q.status === "awaiting_student" || q.status === "accepted")));
	const respondInspectionQuote = useFanecto((s) => s.respondInspectionQuote);
	const payInspectionQuote = useFanecto((s) => s.payInspectionQuote);
	const payPaymentRequest = useFanecto((s) => s.payPaymentRequest);
	const paymentReady = isPaymentIntegrationReady();
	const openRequestCount = requests.length + inspectionQuotesOpen.length;
	const [q, setQ] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("all");
	const [status, setStatus] = (0, import_react.useState)("all");
	const [detailId, setDetailId] = (0, import_react.useState)(null);
	const totalPaid = (0, import_react.useMemo)(() => payments.filter((p) => p.status === "captured" || p.status === "settled").reduce((sum, p) => sum + amountOf(p), 0), [payments]);
	const filtered = (0, import_react.useMemo)(() => {
		return [...payments].filter((p) => {
			if (kind !== "all" && p.kind !== kind) return false;
			if (status !== "all" && p.status !== status) return false;
			if (q.trim()) {
				const propId = "propertyId" in p ? p.propertyId : void 0;
				const prop = propId ? properties.find((x) => x.id === propId) : void 0;
				if (!`${p.reference} ${p.kind} ${p.status} ${prop?.title ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
			}
			return true;
		}).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	}, [
		payments,
		kind,
		status,
		q,
		properties
	]);
	const detail = detailId ? payments.find((p) => p.id === detailId) : void 0;
	function propertyFor(p) {
		if ("propertyId" in p && p.propertyId) return properties.find((x) => x.id === p.propertyId);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Payments",
				title: "Payments",
				description: "Rent schedule for confirmed tenancies, open requests, and payment history. The 5% Fanecto fee applies only to rent paid through Fanecto."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground",
					children: "Rent schedule"
				}), tenancies.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Your rent schedule appears here once a tenancy is confirmed."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: tenancies.map((tn) => {
						const prop = properties.find((x) => x.id === tn.propertyId);
						const next = rentObligations.filter((o) => o.tenancyId === tn.id && (o.status === "upcoming" || o.status === "due" || o.status === "overdue")).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
						const days = next ? daysUntil(next.dueDate) : null;
						const cd = days != null ? countdownLabel(days) : null;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center",
							children: [
								prop?.images?.[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: prop.images[0],
									alt: "",
									className: "size-14 shrink-0 rounded-xl object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-14 shrink-0 rounded-xl bg-secondary" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium",
											children: prop?.title ?? "Property"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												prop?.area,
												", ",
												prop?.city,
												" ·",
												" ",
												tn.frequency === "monthly" ? "Monthly" : "Yearly",
												" rent",
												" ",
												formatNaira(tn.frequency === "monthly" ? Math.round(tn.annualRent / 12) : tn.annualRent)
											]
										}),
										next && cd ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: cd.tone === "green" ? "mt-1 text-sm text-emerald-800" : cd.tone === "yellow" ? "mt-1 text-sm text-amber-800" : "mt-1 text-sm text-red-800",
											children: [
												"Next due ",
												formatDate(next.dueDate),
												" · ",
												cd.text,
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "sr-only",
													children: [
														" (",
														cd.tone,
														" urgency)"
													]
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted-foreground",
											children: "No upcoming obligation on file."
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [next && next.status !== "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										onClick: () => {
											toast.message("Use Review & pay from the landlord payment request or property flow.");
										},
										children: "Review & pay"
									}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: async () => {
											if (!prop) return;
											const r = await startRentalConversation(prop.id);
											if (r.ok && r.conversationId) window.location.href = `/messages?c=${r.conversationId}`;
											else toast.error(r.error ?? "Could not open conversation");
										},
										children: "Message landlord"
									})]
								})
							]
						}, tn.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 sm:gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Total paid",
						value: formatNaira(totalPaid),
						hint: "Captured & settled"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Transactions",
						value: String(payments.length),
						hint: "All records"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						label: "Open requests",
						value: String(openRequestCount),
						hint: openRequestCount ? "Action needed" : "None pending",
						emphasize: openRequestCount > 0
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground",
					children: "Payment requests"
				}), openRequestCount === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "rounded-2xl border border-dashed border-border bg-card/50 px-4 py-6 text-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No open requests. Rent requests from a landlord or agent, and inspection payment requests from an inspector, appear here."
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "space-y-3",
					children: [inspectionQuotesOpen.map((iq) => {
						const prop = properties.find((p) => p.id === iq.propertyId);
						const insp = users.find((u) => u.id === iq.inspectorId);
						const needsAccept = iq.status === "awaiting_student";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl border border-primary/20 bg-card p-4 shadow-[var(--shadow-border)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-semibold uppercase tracking-wide text-primary",
											children: "Inspection payment request"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-medium leading-snug",
											children: prop?.title ?? "Property"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 text-sm text-muted-foreground",
											children: [
												insp ? `From ${insp.displayName} (Inspector)` : "From inspector",
												" · ",
												"Appointment ",
												formatDate(iq.scheduledAt)
											]
										}),
										iq.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm text-muted-foreground line-clamp-2",
											children: iq.note
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-1 text-xs capitalize text-muted-foreground",
											children: ["Status: ", iq.status.replace(/_/g, " ")]
										})
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted-foreground",
										children: [
											"Inspection ",
											formatNaira(iq.inspectionFee),
											iq.transportFee > 0 ? ` + transport ${formatNaira(iq.transportFee)}` : "",
											" · ",
											"20/80 split after payment"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-semibold tabular-nums",
										children: formatNaira(iq.totalPayable)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-2",
									children: needsAccept ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: async () => {
											const res = await respondInspectionQuote(iq.id, "decline");
											if (!res.ok) toast.error(res.error ?? "Could not decline");
											else toast.message("Request declined.");
										},
										children: "Decline"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										onClick: async () => {
											const acc = await respondInspectionQuote(iq.id, "accept");
											if (!acc.ok) {
												toast.error(acc.error ?? "Could not accept");
												return;
											}
											if (!paymentReady) {
												toast.message("Quote accepted. Payment stays pending until the backend payment contract is live.");
												return;
											}
											const pay = await payInspectionQuote(iq.id);
											if (!pay.ok) toast.error(pay.error ?? "Could not pay");
											else if (pay.mock) toast.message(pay.note ?? "No payment provider is configured — the server recorded a mock capture.");
											else toast.success("Inspection payment captured.");
										},
										children: paymentReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Accept & pay ", formatNaira(iq.totalPayable)] }) : "Accept"
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										disabled: !paymentReady,
										onClick: async () => {
											if (!paymentReady) return;
											const pay = await payInspectionQuote(iq.id);
											if (!pay.ok) toast.error(pay.error ?? "Could not pay");
											else if (pay.mock) toast.message(pay.note ?? "No payment provider is configured — the server recorded a mock capture.");
											else toast.success("Inspection payment captured.");
										},
										children: ["Pay ", formatNaira(iq.totalPayable)]
									}), paymentReady ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPendingNotice, { compact: true })] })
								})]
							})]
						}, iq.id);
					}), requests.map((r) => {
						const prop = properties.find((p) => p.id === r.propertyId);
						const from = users.find((u) => u.id === r.fromUserId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl border border-primary/20 bg-card p-4 shadow-[var(--shadow-border)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-semibold uppercase tracking-wide text-primary",
											children: "Rental payment request"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-medium leading-snug",
											children: prop?.title ?? "Property"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 text-sm text-muted-foreground",
											children: [
												from ? `From ${from.displayName}` : "From landlord / agent",
												" · ",
												"Due ",
												formatDate(r.dueDate)
											]
										})
									]
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-muted-foreground",
										children: [
											"Rent ",
											formatNaira(r.annualRent),
											" + 5% ",
											formatNaira(r.fanectoFee)
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-semibold tabular-nums",
										children: formatNaira(r.totalPayable)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "sm",
										onClick: async () => {
											const res = await payPaymentRequest(r.id);
											if (!res.ok) {
												toast.error(res.error ?? "Payment could not be completed.");
												return;
											}
											if (res.note) toast.message(res.note);
											else toast.success("Payment captured.");
										},
										children: ["Pay ", formatNaira(r.totalPayable)]
									}), paymentReady ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPendingNotice, { compact: true })]
								})]
							})]
						}, r.id);
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground",
							children: "Transaction history"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-full sm:w-52",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: q,
								onChange: (e) => setQ(e.target.value),
								placeholder: "Search…",
								className: "h-9 border-0 bg-secondary/70 pl-8 shadow-none"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-1.5",
						children: [
							[
								"all",
								"rental",
								"inspection",
								"roommate"
							].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								active: kind === k,
								onClick: () => setKind(k),
								children: k === "all" ? "All" : typeLabel(k)
							}, k)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mx-1 hidden h-6 w-px bg-border sm:inline-block" }),
							[
								"all",
								"captured",
								"settled",
								"settlement_pending",
								"failed",
								"disputed"
							].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								active: status === s,
								onClick: () => setStatus(s),
								muted: true,
								children: s === "all" ? "Any status" : s.replace(/_/g, " ")
							}, s))
						]
					}),
					filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-dashed border-border bg-card/50 px-4 py-10 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: "No matching transactions"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: payments.length === 0 ? "Rent, inspection, and roommate payments will appear here." : "Try clearing search or filters."
							}),
							(kind !== "all" || status !== "all" || q) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "mt-3",
								size: "sm",
								variant: "outline",
								onClick: () => {
									setKind("all");
									setStatus("all");
									setQ("");
								},
								children: "Clear filters"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "overflow-hidden rounded-2xl border border-border bg-card",
						children: filtered.map((p, i) => {
							const prop = propertyFor(p);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: cn(i > 0 && "border-t border-border"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setDetailId(p.id),
									className: "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-secondary/50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-x-2 gap-y-0.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-medium tabular-nums",
												children: p.reference
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-muted-foreground",
												children: ["· ", typeLabel(p.kind)]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-0.5 truncate text-xs text-muted-foreground",
											children: [formatDate(p.createdAt), prop ? ` · ${prop.title}` : ""]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex shrink-0 flex-col items-end gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-semibold tabular-nums",
											children: formatNaira(amountOf(p))
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPill, { status: p.status })]
									})]
								})
							}, p.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(detail),
				onOpenChange: (o) => !o && setDetailId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
					className: "max-w-sm",
					children: detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Transaction detail" }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "space-y-2.5 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Reference",
									value: detail.reference,
									mono: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Type",
									value: typeLabel(detail.kind)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Date",
									value: formatDate(detail.createdAt)
								}),
								propertyFor(detail) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Property",
									value: propertyFor(detail).title
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Amount",
									value: formatNaira(amountOf(detail)),
									mono: true
								}),
								detail.kind === "rental" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Rent",
									value: formatNaira(detail.grossRent),
									mono: true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Fanecto fee (5%)",
									value: formatNaira(detail.fanectoFee),
									mono: true
								})] }) : null,
								detail.kind === "inspection" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Inspection payments do not include the 5% rental fee."
								}) : null,
								detail.kind === "roommate" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Roommate connection fee only — not a guarantee of acceptance."
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailRow, {
									label: "Status",
									value: detail.status.replace(/_/g, " ")
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Payment record from Fanecto — not a bank-confirmed receipt."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogFooter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => setDetailId(null),
							children: "Close"
						}) })
					] }) : null
				})
			})
		]
	});
}
function StatCard({ label, value, hint, emphasize }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("rounded-2xl border bg-card p-3 sm:p-4", emphasize ? "border-primary/30" : "border-border"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-[11px]",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 truncate text-base font-semibold tabular-nums tracking-tight sm:text-xl",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-[10px] text-muted-foreground sm:text-xs",
				children: hint
			})
		]
	});
}
function Chip({ active, onClick, children, muted }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		className: cn("rounded-full px-2.5 py-1 text-[11px] font-medium capitalize transition-colors", active ? muted ? "bg-foreground text-background" : "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"),
		children
	});
}
function DetailRow({ label, value, mono }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "shrink-0 text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: cn("text-right font-medium capitalize", mono && "tabular-nums normal-case"),
			children: value
		})]
	});
}
//#endregion
export { PaymentsRoute as component };
