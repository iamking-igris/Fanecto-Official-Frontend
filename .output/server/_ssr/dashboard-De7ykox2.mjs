import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira, p as formatDateTime } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { B as CircleCheck, K as CalendarClock, R as ClipboardList, S as MessageSquare, Y as Banknote, d as ShieldCheck, n as Wallet, w as MapPin } from "../_libs/lucide-react.mjs";
import { n as InspectionPill } from "./status-pill-VplHerQ-.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { d as resolveAvailability } from "./inspector-availability-BiDXdi-6.mjs";
import { i as identityStatus, r as getInspectorOnboarding, t as availabilityOpen } from "./inspector-onboarding-CsjMnmJl.mjs";
import { n as sumInspectorShare, t as selectInspectorEarnings } from "./inspection-earnings-BM9w_gAu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-De7ykox2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS = [
	{
		title: "Dashboard overview",
		body: "Track inquiries, quotes, access approval and reports from this home screen."
	},
	{
		title: "Inspections",
		body: "Open Inspections to accept work, schedule visits and submit reports."
	},
	{
		title: "Messages",
		body: "Negotiate timing and fees in chat, then send a formal payment request."
	},
	{
		title: "Availability",
		body: "Set working hours and service areas before you open for new requests."
	},
	{
		title: "Earnings",
		body: "Eligible earnings appear after you submit a report — 80% inspector / 20% Fanecto."
	},
	{
		title: "Profile & settings",
		body: "Complete your profile, optional fee range and identity verification under Profile and Settings."
	}
];
function InspectorTour({ open, onClose }) {
	const markTourCompleted = useFanecto((s) => s.markTourCompleted);
	const [step, setStep] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (open) setStep(0);
	}, [open]);
	if (!open) return null;
	const s = STEPS[step];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] flex items-end justify-center bg-charcoal/40 p-4 sm:items-center",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Product tour",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-2xl bg-card p-5 shadow-[var(--shadow-lift)]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
					children: [
						"Step ",
						step + 1,
						" of ",
						STEPS.length
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-2 font-display text-xl font-medium",
					children: s.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: s.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							disabled: step === 0,
							onClick: () => setStep((n) => Math.max(0, n - 1)),
							children: "Back"
						}),
						step < STEPS.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => setStep((n) => n + 1),
							children: "Next"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => {
								markTourCompleted();
								onClose();
							},
							children: "Finish tour"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => {
								markTourCompleted();
								onClose();
							},
							children: "Skip tour"
						})
					]
				})
			]
		})
	});
}
function View() {
	const user = useCurrentFanectoUser();
	const properties = useFanecto((s) => s.properties);
	const users = useFanecto((s) => s.users);
	const inspections = useFanecto((s) => s.inspections.filter((i) => i.inspectorId === user?.id));
	const quotes = useFanecto((s) => s.inspectionQuotes);
	const payoutAccounts = useFanecto((s) => s.payoutAccounts);
	const dismissGuide = useFanecto((s) => s.dismissOnboardingGuide);
	const [tourOpen, setTourOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		if (new URLSearchParams(window.location.search).get("tour") === "1") setTourOpen(true);
	}, []);
	const newInquiries = inspections.filter((i) => {
		if (i.status !== "requested") return false;
		return !quotes.some((q) => q.inspectionId === i.id && q.status !== "superseded" && q.status !== "cancelled");
	});
	const legacyNew = inspections.filter((i) => ["awaiting_confirmation", "paid"].includes(i.status));
	const newRequests = [...newInquiries, ...legacyNew];
	const quoteAwaiting = inspections.filter((i) => quotes.some((q) => q.inspectionId === i.id && q.status === "awaiting_student"));
	const awaitingPayment = inspections.filter((i) => i.status === "payment_pending" || quotes.some((q) => q.inspectionId === i.id && q.status === "accepted"));
	const awaitingAuth = inspections.filter((i) => i.status === "awaiting_property_authorization");
	const upcoming = inspections.filter((i) => [
		"confirmed",
		"scheduled",
		"in_progress"
	].includes(i.status));
	const reportsDue = inspections.filter((i) => [
		"in_progress",
		"confirmed",
		"scheduled"
	].includes(i.status) && i.propertyAuthorizationStatus === "approved" && i.reportStatus !== "ready");
	const money = useFanecto((s) => {
		if (!user) return {
			eligible: 0,
			pending: 0,
			paid: 0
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
			paid: sumInspectorShare(rows, ["paid"])
		};
	});
	const onboarding = user ? getInspectorOnboarding(user, payoutAccounts, true) : null;
	const avail = user ? resolveAvailability(user) : null;
	const openAvail = user ? availabilityOpen(user) : false;
	const idStatus = user ? identityStatus(user) : "not_started";
	const hasPayout = payoutAccounts.some((a) => a.userId === user?.id);
	const nextAction = (0, import_react.useMemo)(() => {
		if (!user || !onboarding) return null;
		const next = onboarding.steps.find((s) => s.required && s.status !== "complete" && s.status !== "approved" && s.status !== "submitted");
		if (next) return {
			label: next.label,
			href: next.href
		};
		if (idStatus === "submitted") return {
			label: "Identity under review",
			href: "/settings/verification"
		};
		if (openAvail) return {
			label: "View inspection requests",
			href: "/inspector/inspections"
		};
		return {
			label: "Open availability when ready",
			href: "/inspector/availability"
		};
	}, [
		user,
		onboarding,
		idStatus,
		openAvail
	]);
	if (!user) return null;
	const showBigOnboarding = onboarding?.showCard && !onboarding.complete;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8 pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectorTour, {
				open: tourOpen,
				onClose: () => setTourOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-border)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 items-start gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: user.avatar,
							alt: "",
							className: "size-14 shrink-0 rounded-full object-cover ring-2 ring-primary/15 sm:size-16"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-[0.14em] text-primary",
									children: "Inspector workspace"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "mt-1 font-display text-2xl font-medium tracking-tight sm:text-3xl",
									children: [
										"Hello, ",
										user.firstName,
										"."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 max-w-xl text-sm text-muted-foreground",
									children: "Manage inspection requests, send formal quotes, submit reports, and track when your 80% share becomes eligible — after the report, not before."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusChip, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-3.5" }),
											label: idStatus === "approved" ? "Identity approved" : idStatus === "submitted" ? "Identity under review" : "Identity not started",
											tone: idStatus === "approved" ? "good" : idStatus === "submitted" ? "warn" : "muted"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusChip, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, { className: "size-3.5" }),
											label: openAvail ? "Open for requests" : avail?.status === "paused" ? "Availability paused" : "Availability not open",
											tone: openAvail ? "good" : "muted"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusChip, {
											icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-3.5" }),
											label: hasPayout ? "Payout account on file" : "No payout account",
											tone: hasPayout ? "good" : "warn"
										})
									]
								})
							]
						})]
					}), nextAction ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: nextAction.href,
							children: nextAction.label
						})
					}) : null]
				})
			}),
			!user.welcomeSeen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-4 border-primary/25 p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.12em] text-primary",
						children: "Welcome"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-display text-2xl font-medium",
						children: "Welcome to Fanecto"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Complete identity, profile, availability and payout setup so you can receive inspection work with confidence."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => useFanecto.getState().markWelcomeSeen(),
						children: "Start setup"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => useFanecto.getState().markWelcomeSeen(),
						children: "Continue to dashboard"
					})]
				})]
			}) : null,
			user.welcomeSeen && showBigOnboarding && onboarding ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-primary/20 bg-gradient-to-br from-card to-primary/[0.04] p-5 sm:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.12em] text-primary",
								children: "Setup"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 font-display text-xl font-medium sm:text-2xl",
								children: "Get ready for inspections"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "Progress uses saved data only — visiting a page does not complete a step."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display text-3xl tabular-nums text-primary",
								children: [onboarding.progress, "%"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "required setup"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 h-2 overflow-hidden rounded-full bg-secondary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-primary transition-all",
							style: { width: `${onboarding.progress}%` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-5 grid gap-2 sm:grid-cols-2",
						children: onboarding.steps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-card/80 px-3 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium",
									children: s.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] capitalize text-muted-foreground",
									children: [s.status.replace(/_/g, " "), !s.required ? " · optional" : ""]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								className: "shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: s.href,
									children: s.status === "complete" || s.status === "approved" ? "View" : "Continue"
								})
							})]
						}, s.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => setTourOpen(true),
							children: "Start product tour"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "ghost",
							onClick: () => dismissGuide(),
							children: "Dismiss for now"
						})]
					})
				]
			}) : user.welcomeSeen && onboarding?.complete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 px-4 py-3 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-center gap-2 font-medium text-emerald-950",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 text-emerald-700" }),
						"Your inspector profile is set up",
						idStatus === "submitted" ? " · identity still under review" : ""
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => setTourOpen(true),
					children: "Restart tour"
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "New inquiries",
						value: newRequests.length,
						href: "/inspector/inspections"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Quotes out",
						value: quoteAwaiting.length,
						href: "/inspector/inspections"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Awaiting pay",
						value: awaitingPayment.length,
						href: "/inspector/inspections"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Awaiting access",
						value: awaitingAuth.length,
						href: "/inspector/inspections"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Upcoming",
						value: upcoming.length,
						href: "/inspector/inspections"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MiniStat, {
						label: "Reports due",
						value: reportsDue.length,
						href: "/inspector/inspections"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6 lg:col-span-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkSection, {
							title: "New inquiries",
							empty: "No new inquiries. When a student starts an inspection conversation, it shows up here.",
							action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/inspector/inspections",
								className: "text-sm font-medium text-primary",
								children: "All jobs"
							}),
							children: newRequests.slice(0, 4).map((i) => {
								const p = properties.find((x) => x.id === i.propertyId);
								const client = users.find((u) => u.id === i.seekerId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkRow, {
									title: p?.title ?? "Property",
									meta: `${p?.area ?? ""}${p?.city ? `, ${p.city}` : ""} · ${client?.displayName ?? "Client"}`,
									status: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status }),
									href: `/inspector/inspections/${i.id}`,
									image: p?.images?.[0]
								}, i.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkSection, {
							title: "Upcoming inspections",
							empty: "No confirmed visits yet. Access approval and payment must complete before a visit is confirmed.",
							children: upcoming.slice(0, 4).map((i) => {
								const p = properties.find((x) => x.id === i.propertyId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkRow, {
									title: p?.title ?? "Property",
									meta: i.scheduledAt ? formatDateTime(i.scheduledAt) : "Schedule pending",
									status: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status }),
									href: `/inspector/inspections/${i.id}`,
									image: p?.images?.[0]
								}, i.id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkSection, {
							title: "Reports due",
							empty: "No reports waiting. Submit the shared report after the visit — that unlocks payout eligibility.",
							children: reportsDue.slice(0, 3).map((i) => {
								const p = properties.find((x) => x.id === i.propertyId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkRow, {
									title: p?.title ?? "Property",
									meta: "Access approved · report required",
									status: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status }),
									href: `/inspector/inspections/${i.id}`,
									image: p?.images?.[0]
								}, i.id);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Banknote, { className: "size-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-lg font-medium",
									children: "Earnings"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "Eligible only after report submission. Payouts are not implemented by the backend yet."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
								className: "mt-4 space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-muted-foreground",
											children: "Pending (awaiting report)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "tabular-nums font-medium",
											children: formatNaira(money.pending)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-muted-foreground",
											children: "Eligible"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "tabular-nums font-medium text-primary",
											children: formatNaira(money.eligible)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex justify-between text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-muted-foreground",
											children: "Paid out"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "tabular-nums font-medium",
											children: formatNaira(money.paid)
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/inspector/earnings",
										children: "Earnings"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "sm",
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/inspector/payouts",
										children: hasPayout ? "Payout account" : "Add payout account"
									})
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-lg font-medium",
							children: "Shortcuts"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-1",
							children: [
								{
									to: "/inspector/inspections",
									label: "Inspections",
									icon: ClipboardList
								},
								{
									to: "/inspector/messages",
									label: "Messages",
									icon: MessageSquare
								},
								{
									to: "/inspector/availability",
									label: "Availability",
									icon: MapPin
								},
								{
									to: "/inspector/payouts",
									label: "Payouts",
									icon: Wallet
								}
							].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								className: "flex items-center gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-secondary/60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "size-4 text-primary" }), item.label]
							}) }, item.to))
						})]
					})]
				})]
			})
		]
	});
}
function StatusChip({ icon, label, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", tone === "good" && "bg-emerald-50 text-emerald-900", tone === "warn" && "bg-amber-50 text-amber-950", tone === "muted" && "bg-secondary text-muted-foreground"),
		children: [icon, label]
	});
}
function MiniStat({ label, value, href }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: href,
		className: "rounded-2xl border border-border bg-card px-3 py-3 transition-colors hover:border-primary/30",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-0.5 font-display text-2xl tabular-nums",
			children: value
		})]
	});
}
function WorkSection({ title, empty, action, children }) {
	const has = (Array.isArray(children) ? children.filter(Boolean) : [children]).some(Boolean) && (Array.isArray(children) ? children.length > 0 : Boolean(children));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-3 flex items-end justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-xl font-medium tracking-tight",
			children: title
		}), action]
	}), !has || Array.isArray(children) && children.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "rounded-2xl border border-dashed border-border bg-card/50 px-4 py-6 text-sm text-muted-foreground",
		children: empty
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-2",
		children
	})] });
}
function WorkRow({ title, meta, status, href, image }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: href,
		className: "flex gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary/25",
		children: [image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: image,
			alt: "",
			className: "size-14 shrink-0 rounded-xl object-cover"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-14 shrink-0 rounded-xl bg-secondary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "truncate font-medium",
					children: title
				}), status]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-sm text-muted-foreground",
				children: meta
			})]
		})]
	}) });
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["inspector"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
