import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira, p as formatDateTime, y as inspectionSplit } from "./store-CG2WkcED.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as Route$70 } from "./router-CCUoQubx.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { n as InspectionPill } from "./status-pill-ARb55Gk4.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as RoleGate } from "./role-gate-DAI3xFie.mjs";
import { n as LockedChatBanner, t as FundsStatusBanner } from "./inspection-status-banners-BCrppKT5.mjs";
import { t as Stars } from "./stars-CgoZnYLB.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inspections-B1dsoY5b.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function InspectionsRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionsPage, {})
	});
}
function InspectionsPage() {
	const { id, view } = Route$70.useSearch();
	const user = useCurrentFanectoUser();
	const [filter, setFilter] = (0, import_react.useState)("all");
	const inspections = useFanecto((s) => s.inspections.filter((i) => i.seekerId === user?.id));
	const properties = useFanecto((s) => s.properties);
	const users = useFanecto((s) => s.users);
	const conversations = useFanecto((s) => s.conversations);
	useFanecto((s) => s.payments);
	useFanecto((s) => s.inspectionRefunds);
	useFanecto((s) => s.cancelInspection);
	const [cancelOpen, setCancelOpen] = (0, import_react.useState)(false);
	const filtered = (0, import_react.useMemo)(() => {
		return inspections.filter((i) => {
			if (filter === "pending") return [
				"payment_pending",
				"requested",
				"awaiting_confirmation",
				"paid",
				"awaiting_property_authorization"
			].includes(i.status);
			if (filter === "upcoming") return [
				"confirmed",
				"scheduled",
				"in_progress"
			].includes(i.status);
			if (filter === "completed") return [
				"report_ready",
				"completed",
				"settlement_pending",
				"settled"
			].includes(i.status);
			if (filter === "cancelled") return [
				"declined",
				"access_declined",
				"cancelled",
				"disputed"
			].includes(i.status);
			return true;
		});
	}, [inspections, filter]);
	const selected = inspections.find((i) => i.id === id) ?? filtered[0] ?? inspections[0];
	const property = properties.find((p) => p.id === selected?.propertyId);
	users.find((u) => u.id === selected?.inspectorId);
	const conv = conversations.find((c) => c.inspectionId === selected?.id);
	const hasReport = !!selected?.report && [
		"report_ready",
		"completed",
		"settlement_pending",
		"settled"
	].includes(selected.status);
	const showReport = view === "report" && hasReport && selected;
	const tabs = [
		{
			id: "all",
			label: "All"
		},
		{
			id: "pending",
			label: "Pending"
		},
		{
			id: "upcoming",
			label: "Upcoming"
		},
		{
			id: "completed",
			label: "Completed"
		},
		{
			id: "cancelled",
			label: "Cancelled"
		}
	];
	if (!inspections.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "Inspections",
			title: "Inspections",
			description: "Track your property inspections and view completed inspection reports."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No inspections yet",
			body: "Open a home and book an inspector. Choose an inspector, chat about timing and cost, then pay only after you accept their payment request. The report is physical observation — not a title search.",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/properties",
					children: "Find a home"
				})
			})
		})]
	});
	if (showReport && selected && property) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportView, {
		inspectionId: selected.id,
		onBack: () => {}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Inspections",
				title: "Inspections",
				description: "Track your property inspections and view completed inspection reports. Reports reflect what the inspector observed — not legal title."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(t.id),
					className: cn("min-h-10 rounded-full px-4 text-sm font-medium", filter === t.id ? "bg-primary text-primary-foreground" : "bg-secondary"),
					children: t.label
				}, t.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: filtered.map((i) => {
						const p = properties.find((x) => x.id === i.propertyId);
						const insp = users.find((u) => u.id === i.inspectorId);
						const done = [
							"report_ready",
							"completed",
							"settlement_pending",
							"settled"
						].includes(i.status);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inspections",
							search: { id: i.id },
							className: cn("block rounded-xl bg-card px-4 py-3 shadow-[var(--shadow-border)] transition-colors", selected?.id === i.id ? "ring-2 ring-primary/30" : "hover:bg-secondary/40"),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "truncate text-sm font-medium",
											children: p?.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [
												p?.area,
												insp?.displayName ? ` · ${insp.displayName}` : "",
												insp?.rating != null ? ` · ★ ${insp.rating}` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-muted-foreground",
											children: [formatNaira(i.fee), i.scheduledAt ? ` · ${formatDateTime(i.scheduledAt)}` : ""]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex shrink-0 flex-col items-end gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status }), done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-medium text-primary",
										children: "View report"
									}) : null]
								})]
							})
						}) }, i.id);
					})
				}), selected && property ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionDetail, {
					inspectionId: selected.id,
					propertyId: property.id,
					inspectorId: selected.inspectorId,
					conversationId: conv?.id,
					hasReport
				}) : null]
			})
		]
	});
}
function InspectionDetail({ inspectionId, propertyId, inspectorId, conversationId, hasReport }) {
	const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
	const property = useFanecto((s) => s.properties.find((p) => p.id === propertyId));
	const inspector = useFanecto((s) => s.users.find((u) => u.id === inspectorId));
	const split = inspectionSplit(inspection.fee);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "space-y-4 p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
							children: "Inspection detail"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-medium",
							children: property.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								property.area,
								", ",
								property.city
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: inspection.status })]
			}),
			property.images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: property.images[0],
				alt: "",
				className: "aspect-[16/9] w-full rounded-xl object-cover"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "Inspector"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: inspector?.displayName ?? "Inspector"
						}),
						inspector?.rating != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-muted-foreground",
							children: [
								"★ ",
								inspector.rating,
								" platform rating"
							]
						}) : null
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Appointment"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: inspection.scheduledAt ? formatDateTime(inspection.scheduledAt) : "To be confirmed"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Inspection fee"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium tabular-nums",
								children: formatNaira(inspection.fee)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Client pays ",
									formatNaira(inspection.fee),
									". Fanecto 20% (",
									formatNaira(split.fanecto),
									") · Inspector 80% (",
									formatNaira(split.inspector),
									") after report submission."
								]
							})
						]
					})
				]
			}),
			!inspection.chatUnlocked && inspection.status !== "declined" && inspection.status !== "cancelled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockedChatBanner, {
				role: "student",
				hasQuote: inspection.status !== "requested"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FundsStatusBanner, {
				inspection,
				role: "student"
			}),
			inspection.status === "awaiting_property_authorization" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-secondary/60 px-3 py-2 text-sm",
				children: "Payment received. The landlord or authorised agent must approve property access before this visit is confirmed. Paying does not unlock the property."
			}) : null,
			inspection.status === "confirmed" || inspection.status === "scheduled" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-secondary/40 px-3 py-2 text-sm",
				children: "✓ Property access authorized · visit confirmed"
			}) : null,
			inspection.status === "awaiting_confirmation" || inspection.status === "paid" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-secondary/60 px-3 py-2 text-sm",
				children: "Payment received. Waiting for property access approval."
			}) : null,
			inspection.status === "requested" || inspection.status === "payment_pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl bg-secondary/40 px-3 py-2 text-sm",
				children: "Waiting for the inspector's price. You'll see the full fee and transport under Payments. Chat opens only after you pay."
			}) : null,
			inspection.status === "declined" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-border bg-card p-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "You declined this price. No payment was taken."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/properties/$id",
						params: { id: property.id },
						search: { inspect: "1" },
						children: "Request inspection again"
					})
				})]
			}) : [
				"cancelled",
				"access_declined",
				"no_show"
			].includes(inspection.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefundStatusCard, {
				inspectionId: inspection.id,
				status: inspection.status
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 border-t pt-4",
				children: [
					hasReport ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inspections",
							search: {
								id: inspectionId,
								view: "report"
							},
							children: "View report"
						})
					}) : null,
					![
						"completed",
						"report_ready",
						"settled",
						"settlement_pending",
						"cancelled"
					].includes(inspection.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CancelInspectionButton, { inspectionId }) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties/$id",
							params: { id: property.id },
							search: { from: `/inspections?id=${inspectionId}` },
							children: "View property"
						})
					}),
					inspection.chatUnlocked && conversationId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/messages",
							search: { c: conversationId },
							children: "Message inspector"
						})
					}) : null
				]
			}),
			hasReport ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RateSection, {
				inspectionId,
				inspectorName: inspector?.displayName ?? "Inspector",
				clientRating: inspection.clientRating,
				ratingSubmitted: !!inspection.ratingSubmitted
			}) : null
		]
	});
}
function RefundStatusCard({ inspectionId, status }) {
	const refund = useFanecto((s) => s.inspectionRefunds.filter((r) => r.inspectionId === inspectionId))[0];
	const payment = useFanecto((s) => s.payments.find((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled" || p.status === "refunded")));
	const reason = status === "access_declined" ? "Access was refused." : status === "declined" ? "The inspector declined this appointment." : status === "no_show" ? "Marked as not completed." : "This inspection was cancelled.";
	if (!refund && !payment) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card p-4 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-medium",
			children: reason
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-muted-foreground",
			children: "No payment was taken, so there's nothing to refund."
		})]
	});
	const steps = [
		"initiated",
		"processing",
		"refunded"
	];
	const idx = refund?.status === "failed" ? -1 : steps.indexOf(refund?.status ?? "initiated");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 rounded-xl border border-border bg-card p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: reason
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold capitalize",
				children: refund ? `Refund ${refund.status.replace(/_/g, " ")}` : "No refund record"
			})]
		}), refund ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm tabular-nums",
				children: [
					"Amount: ",
					formatNaira(refund.amount),
					" · Ref ",
					refund.id
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Refunds are created and processed by the backend and its payment provider."
			}),
			refund.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: "Refund needs attention."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "flex flex-wrap gap-2 text-[11px]",
				children: steps.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: i <= idx ? "rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary" : "rounded-full bg-secondary px-2 py-0.5 text-muted-foreground",
					children: s === "initiated" ? "Started" : s === "processing" ? "Processing" : "Refunded"
				}, s))
			})
		] }) : null]
	});
}
function CancelInspectionButton({ inspectionId }) {
	const cancelInspection = useFanecto((s) => s.cancelInspection);
	const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
	const payments = useFanecto((s) => s.payments);
	const properties = useFanecto((s) => s.properties);
	const users = useFanecto((s) => s.users);
	const [open, setOpen] = (0, import_react.useState)(false);
	if (!inspection) return null;
	const prop = properties.find((p) => p.id === inspection.propertyId);
	const inspector = users.find((u) => u.id === inspection.inspectorId);
	const paidAmount = payments.find((p) => p.kind === "inspection" && p.inspectionId === inspectionId && (p.status === "captured" || p.status === "settled"))?.amount ?? 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		size: "sm",
		variant: "outline",
		onClick: () => setOpen(true),
		children: "Cancel inspection"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Cancel this inspection?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					prop?.title ?? "Property",
					" · ",
					inspector?.displayName ?? "Inspector",
					inspection.scheduledAt ? ` · ${formatDateTime(inspection.scheduledAt)}` : ""
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "capitalize text-muted-foreground",
						children: ["Status: ", inspection.status.replace(/_/g, " ")]
					}), paidAmount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Amount paid: ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium tabular-nums",
							children: formatNaira(paidAmount)
						}),
						". Cancelling an inspection is not supported by the backend yet."
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No payment has been captured for this inspection, so there is nothing to refund." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setOpen(false),
					children: "Go back"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					onClick: async () => {
						const r = await cancelInspection(inspectionId, "Student cancelled unfinished inspection");
						if (!r.ok) toast.error(r.error ?? "Could not cancel.");
						else {
							toast.success("Cancelled.");
							setOpen(false);
						}
					},
					children: "Confirm cancel"
				})] })
			]
		})
	})] });
}
function RateSection({ inspectionId, inspectorName, clientRating, ratingSubmitted }) {
	const rateInspection = useFanecto((s) => s.rateInspection);
	const [rating, setRating] = (0, import_react.useState)(0);
	const [text, setText] = (0, import_react.useState)("");
	if (ratingSubmitted && clientRating) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border p-4 space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm font-medium",
			children: ["You rated ", inspectorName]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { value: clientRating }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-sm text-muted-foreground",
				children: [clientRating, "/5"]
			})]
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border p-4 space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: "Rate inspector"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"How was your inspection experience with ",
					inspectorName,
					"?"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-1",
				children: [
					1,
					2,
					3,
					4,
					5
				].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": `${n} stars`,
					className: "min-h-11 min-w-11 rounded-lg p-1",
					onClick: () => setRating(n),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { value: n <= rating ? n : 0 })
				}, n))
			}),
			rating > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [rating, "/5 selected"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Select a rating to continue"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				value: text,
				onChange: (e) => setText(e.target.value),
				placeholder: "Optional comment"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				disabled: rating < 1,
				onClick: async () => {
					const r = await rateInspection(inspectionId, rating, text);
					if (!r.ok) toast.error(r.error ?? "Could not submit the rating.");
					else toast.success("Rating submitted");
				},
				children: "Submit rating"
			})
		]
	});
}
function ReportView({ inspectionId }) {
	const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
	const property = useFanecto((s) => s.properties.find((p) => p.id === inspection?.propertyId));
	const inspector = useFanecto((s) => s.users.find((u) => u.id === inspection?.inspectorId));
	const report = inspection?.report;
	if (!inspection || !property || !report) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Report not available."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "outline",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/inspections",
				search: { id: inspectionId },
				children: "Back"
			})
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
						children: "Inspection report"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-2xl font-medium",
						children: property.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							property.area,
							", ",
							property.city
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: inspection.status })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-1 p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Inspected by"
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: inspector?.displayName
						}),
						inspector?.rating != null ? ` · ★ ${inspector.rating}` : ""
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Appointment"
						}),
						" ",
						inspection.scheduledAt ? formatDateTime(inspection.scheduledAt) : "—"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Submitted"
						}),
						" ",
						inspection.submittedAt || report.completedAt ? formatDateTime(inspection.submittedAt ?? report.completedAt) : "—"
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSection, {
				title: "Summary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 sm:grid-cols-2",
					children: [
						report.generalCondition ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Overall condition",
							value: report.generalCondition
						}) : report.conditionSummary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Condition summary",
							value: report.conditionSummary
						}) : null,
						report.water?.status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Water",
							value: report.water.status
						}) : null,
						report.electricity?.condition ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Electricity",
							value: report.electricity.condition
						}) : null,
						report.matchesListing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
							label: "Matches listing",
							value: report.matchesListing
						}) : null
					]
				})
			}),
			(report.propertyType || report.accessible) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ReportSection, {
				title: "Property basics",
				children: [
					report.propertyType ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Property type",
						value: report.propertyType
					}) : null,
					report.generalCondition ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "General condition",
						value: report.generalCondition
					}) : null,
					report.matchesListing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Matches listing",
						value: report.matchesListing
					}) : null,
					report.accessible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Accessible",
						value: report.accessible
					}) : null
				]
			}),
			report.water && Object.keys(report.water).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ReportSection, {
				title: "Water",
				children: [
					report.water.status ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Running water",
						value: report.water.status
					}) : null,
					report.water.source ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Source",
						value: report.water.source
					}) : null,
					report.water.availability ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Availability",
						value: report.water.availability
					}) : null,
					report.water.pressure ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Pressure",
						value: report.water.pressure
					}) : null,
					report.water.notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: report.water.notes
					}) : null
				]
			}),
			report.electricity && Object.keys(report.electricity).length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ReportSection, {
				title: "Electricity",
				children: [
					report.electricity.available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Available",
						value: report.electricity.available
					}) : null,
					report.electricity.condition ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Condition",
						value: report.electricity.condition
					}) : null,
					report.electricity.backup ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Backup",
						value: report.electricity.backup
					}) : null,
					report.electricity.meter ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Meter",
						value: report.electricity.meter
					}) : null,
					report.electricity.fittings ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						label: "Fittings",
						value: report.electricity.fittings
					}) : null
				]
			}),
			report.utilities ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSection, {
				title: "Utilities observed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: report.utilities
				})
			}) : null,
			report.visibleIssues?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSection, {
				title: "Visible issues",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "list-disc pl-5 text-sm",
					children: report.visibleIssues.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: x }, x))
				})
			}) : null,
			report.listingVsObserved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSection, {
				title: "Listing vs observed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: report.listingVsObserved
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSection, {
				title: "Inspector notes",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "whitespace-pre-wrap text-sm",
					children: report.notes
				})
			}),
			report.evidence?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSection, {
				title: "Inspection evidence",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2 sm:grid-cols-3",
					children: report.evidence.map((url) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: url,
						target: "_blank",
						rel: "noreferrer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url,
							alt: "",
							className: "aspect-square rounded-lg object-cover"
						})
					}, url))
				})
			}) : null,
			report.videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportSection, {
				title: "Inspection video",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					src: report.videoUrl,
					controls: true,
					className: "w-full rounded-xl"
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border bg-secondary/40 px-3 py-2 text-xs text-muted-foreground",
				children: report.disclaimer || "This report records what the inspector physically observed at the property. It is not a legal title search, ownership confirmation, or government record verification."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/inspections",
						search: { id: inspectionId },
						children: "Back to inspection"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/properties/$id",
						params: { id: property.id },
						search: { from: `/inspections?id=${inspectionId}` },
						children: "View property"
					})
				})]
			})
		]
	});
}
function ReportSection({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-lg font-medium",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-2",
			children
		})]
	});
}
function Row({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg bg-secondary/50 px-3 py-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-medium",
			children: value
		})]
	});
}
//#endregion
export { InspectionsRoute as component };
