import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, m as formatNaira, p as formatDateTime, y as inspectionSplit } from "./_ssr/store-BosW5SSx.mjs";
import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./_ssr/button-Ca5uUffC.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { u as Route$5 } from "./_ssr/router-CbD0nihp.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./_ssr/dialog-DfqAVM-6.mjs";
import { t as Input } from "./_ssr/input-DdwPoaIc.mjs";
import { t as Label } from "./_ssr/label---QV-ry4.mjs";
import { t as Textarea } from "./_ssr/textarea-B7oj93kz.mjs";
import { n as InspectionPill } from "./_ssr/status-pill-VplHerQ-.mjs";
import { t as Card } from "./_ssr/card-DA_X49PA.mjs";
import { t as RoleGate } from "./_ssr/role-gate-D1aWYIGZ.mjs";
import { n as LockedChatBanner, t as FundsStatusBanner } from "./_ssr/inspection-status-banners-z1ZacC3Q.mjs";
import { t as INSPECTION_DISCLAIMER } from "./_ssr/types-BVzXqA-w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-CyYGEqq7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CHOICE = [
	"Good",
	"Fair",
	"Poor",
	"Not available",
	"Not inspected",
	"Not tested"
];
function emptyReport() {
	return {
		roomsChecked: [],
		conditionSummary: "",
		utilities: "",
		visibleIssues: [],
		listingVsObserved: "",
		notes: "",
		evidence: [],
		disclaimer: INSPECTION_DISCLAIMER,
		propertyType: "",
		generalCondition: "",
		matchesListing: "",
		accessible: "",
		water: {},
		electricity: {},
		interior: {
			living: {},
			bedroom: {},
			kitchen: {},
			bathroom: {}
		},
		environment: {},
		security: {},
		presentDuring: "",
		photos: [],
		isDraft: true
	};
}
function View({ id }) {
	const inspection = useFanecto((s) => s.inspections.find((i) => i.id === id));
	const property = useFanecto((s) => s.properties.find((p) => p.id === inspection?.propertyId));
	const client = useFanecto((s) => s.users.find((u) => u.id === inspection?.seekerId));
	const conversations = useFanecto((s) => s.conversations);
	const acceptInspection = useFanecto((s) => s.acceptInspection);
	const declineInspection = useFanecto((s) => s.declineInspection);
	const saveDraft = useFanecto((s) => s.saveInspectionReportDraft);
	const completeInspection = useFanecto((s) => s.completeInspection);
	const createInspectionQuote = useFanecto((s) => s.createInspectionQuote);
	const existingQuotes = useFanecto((s) => s.inspectionQuotes.filter((q) => q.inspectionId === id));
	const [acceptOpen, setAcceptOpen] = (0, import_react.useState)(false);
	const [declineOpen, setDeclineOpen] = (0, import_react.useState)(false);
	const [submitOpen, setSubmitOpen] = (0, import_react.useState)(false);
	const [showReport, setShowReport] = (0, import_react.useState)(false);
	const [quoteOpen, setQuoteOpen] = (0, import_react.useState)(false);
	const [qFee, setQFee] = (0, import_react.useState)("");
	const [qTransport, setQTransport] = (0, import_react.useState)("0");
	const [qWhen, setQWhen] = (0, import_react.useState)("");
	const [qNote, setQNote] = (0, import_react.useState)("");
	const [report, setReport] = (0, import_react.useState)(() => inspection?.report ?? emptyReport());
	const [section, setSection] = (0, import_react.useState)(0);
	const conv = (0, import_react.useMemo)(() => conversations.find((c) => c.inspectionId === id), [conversations, id]);
	if (!inspection || !property) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Inspection not found."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "outline",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/inspector/inspections",
				children: "Back to jobs"
			})
		})]
	});
	const split = inspectionSplit(inspection.fee);
	const canRespond = ["awaiting_confirmation", "paid"].includes(inspection.status);
	const awaitingAuth = inspection.status === "awaiting_property_authorization";
	const canStart = ["confirmed", "scheduled"].includes(inspection.status) && inspection.propertyAuthorizationStatus === "approved";
	const canSubmitReport = [
		"confirmed",
		"scheduled",
		"in_progress"
	].includes(inspection.status) && (inspection.propertyAuthorizationStatus === "approved" || inspection.status === "in_progress");
	const isDone = [
		"report_ready",
		"completed",
		"settlement_pending",
		"settled"
	].includes(inspection.status);
	const sections = [
		"Property basics",
		"Water",
		"Electricity",
		"Interior",
		"Environment",
		"Security & access",
		"Notes & evidence",
		"Review"
	];
	function setField(path, value) {
		setReport((r) => {
			const next = { ...r };
			if (path.startsWith("water.")) next.water = {
				...next.water,
				[path.slice(6)]: value
			};
			else if (path.startsWith("electricity.")) next.electricity = {
				...next.electricity,
				[path.slice(12)]: value
			};
			else if (path.startsWith("env.")) next.environment = {
				...next.environment,
				[path.slice(4)]: value
			};
			else if (path.startsWith("sec.")) next.security = {
				...next.security,
				[path.slice(4)]: value
			};
			else if (path.startsWith("int.")) {
				const [, area, key] = path.split(".");
				next.interior = {
					...next.interior,
					[area]: {
						...next.interior?.[area],
						[key]: value
					}
				};
			} else next[path] = value;
			return next;
		});
	}
	function validateForSubmit() {
		if (!report.generalCondition) return "Please set general condition.";
		if (!report.water?.status) return "Please complete the water assessment.";
		if (!report.electricity?.available) return "Please complete the electricity assessment.";
		if (!report.notes?.trim()) return "Overall inspection notes are required.";
		return null;
	}
	function handleSaveDraft() {
		saveDraft(id, report);
		toast.success("Draft saved");
	}
	async function handleSubmit() {
		const err = validateForSubmit();
		if (err) {
			toast.error(err);
			return;
		}
		const finalReport = {
			...report,
			conditionSummary: report.conditionSummary || report.generalCondition || "See checklist",
			utilities: [report.water?.status && `Water: ${report.water.status}`, report.electricity?.condition && `Power: ${report.electricity.condition}`].filter(Boolean).join(". "),
			listingVsObserved: report.matchesListing ? `Matches listing: ${report.matchesListing}` : report.listingVsObserved,
			roomsChecked: report.roomsChecked.length ? report.roomsChecked : [
				"Living area",
				"Bedroom",
				"Kitchen",
				"Bathroom"
			],
			evidence: report.evidence.length > 0 ? report.evidence : report.photos?.map((p) => p.url) ?? [],
			isDraft: false,
			disclaimer: INSPECTION_DISCLAIMER
		};
		const r = await completeInspection(id, finalReport);
		if (!r.ok) {
			toast.error(r.error ?? "Could not submit report");
			return;
		}
		setSubmitOpen(false);
		setShowReport(false);
		toast.success("Inspection report submitted");
	}
	function ChoiceRow({ label, value, onChange, options = CHOICE, readOnly = false }) {
		if (readOnly) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-lg bg-secondary/50 px-3 py-2 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: value?.trim() ? value : "Not provided"
			})]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onChange(o),
					className: cn("min-h-10 rounded-full border px-3 text-sm transition-colors", value === o ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary"),
					children: o
				}, o))
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-24",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
						children: "Inspection job"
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-3 p-4 lg:col-span-2",
					children: [
						property.images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: property.images[0],
							alt: "",
							className: "aspect-[16/9] w-full rounded-xl object-cover"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Client"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: client?.displayName ?? "Client"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground capitalize",
									children: client?.role
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Appointment"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: inspection.scheduledAt ? formatDateTime(inspection.scheduledAt) : "To confirm"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							size: "sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/properties/$id",
								params: { id: property.id },
								search: { from: `/inspector/inspections/${id}` },
								children: "View property"
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-3 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
							children: "Fee breakdown"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Inspection price" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums font-medium",
										children: formatNaira(inspection.fee)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fanecto · 20%" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums",
										children: formatNaira(split.fanecto)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between border-t pt-2 font-medium",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Your estimated amount" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tabular-nums",
										children: formatNaira(split.inspector)
									})]
								})
							]
						}),
						inspection.payoutStatus ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Payout: ",
								inspection.payoutStatus,
								inspection.reportStatus ? ` · Report: ${inspection.reportStatus}` : ""
							]
						}) : null
					]
				})]
			}),
			inspection.status === "requested" && !inspection.chatUnlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-3 p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-medium",
						children: "Send a quote"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Set your inspection fee, transport cost, and appointment time. The student sees the full total and pays before chat opens."
					}),
					existingQuotes.some((q) => q.status === "awaiting_student") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "A quote is already waiting for the student."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						onClick: () => setQuoteOpen(true),
						children: "Send quote"
					})
				]
			}) : null,
			canRespond ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "flex flex-wrap gap-2 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => setAcceptOpen(true),
					children: "Accept inspection"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setDeclineOpen(true),
					children: "Decline inspection"
				})]
			}) : null,
			awaitingAuth ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-2 p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Waiting for property authorization"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "You accepted this job. The landlord or authorized agent must approve access before the appointment is confirmed. You cannot start the inspection or submit a report yet."
				})]
			}) : null,
			inspection.status === "access_declined" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
				className: "p-4 text-sm text-muted-foreground",
				children: "Property access was not authorized. This inspection cannot proceed."
			}) : null,
			canSubmitReport || isDone || canStart ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "flex flex-wrap gap-2 p-4",
				children: [
					canStart ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: async () => {
							const r = await useFanecto.getState().startInspection(id);
							if (!r.ok) toast.error(r.error ?? "Could not start inspection.");
							else toast.success("Inspection marked in progress");
						},
						children: "Start inspection"
					}) : null,
					canSubmitReport ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => {
							setReport(inspection.report ?? emptyReport());
							setShowReport(true);
							setSection(0);
						},
						children: "Submit inspection"
					}) : null,
					isDone && inspection.report ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setShowReport(true),
						children: "View report"
					}) : null,
					conv && inspection.chatUnlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inspector/messages",
							search: { c: conv.id },
							children: "Message client"
						})
					}) : null
				]
			}) : null,
			!inspection.chatUnlocked && inspection.status !== "declined" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockedChatBanner, {
				role: "inspector",
				hasQuote: inspection.status !== "requested"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FundsStatusBanner, {
				inspection,
				role: "inspector"
			}),
			inspection.status === "declined" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Student declined this price."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-muted-foreground",
					children: "No payment was taken. This job is closed."
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: quoteOpen,
				onOpenChange: setQuoteOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Send inspection quote" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Appointment"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "datetime-local",
									value: qWhen,
									onChange: (e) => setQWhen(e.target.value),
									className: "min-h-11"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Inspection fee (₦)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									inputMode: "numeric",
									value: qFee,
									onChange: (e) => setQFee(e.target.value.replace(/\D/g, "")),
									className: "min-h-11"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Transport (₦)"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									inputMode: "numeric",
									value: qTransport,
									onChange: (e) => setQTransport(e.target.value.replace(/\D/g, "")),
									className: "min-h-11"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Note"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: qNote,
									onChange: (e) => setQNote(e.target.value),
									maxLength: 200,
									className: "min-h-11"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setQuoteOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							if (!qWhen) {
								toast.error("Choose a date and time");
								return;
							}
							const fee = Number(qFee);
							if (!Number.isFinite(fee) || fee < 1) {
								toast.error("Enter a valid fee");
								return;
							}
							const res = await createInspectionQuote({
								inspectionId: id,
								scheduledAt: new Date(qWhen).toISOString(),
								inspectionFee: fee,
								transportFee: Number(qTransport) || 0,
								note: qNote || void 0
							});
							if (!res.ok) toast.error(res.error ?? "Could not send");
							else {
								toast.success("Quote sent. The student will see it under Payments.");
								setQuoteOpen(false);
							}
						},
						children: "Send quote"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: acceptOpen,
				onOpenChange: setAcceptOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Accept this inspection?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: property.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground",
								children: [
									property.area,
									" ·",
									" ",
									inspection.scheduledAt ? formatDateTime(inspection.scheduledAt) : "Time TBC"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Inspection price ",
								formatNaira(inspection.fee),
								" · Your amount after Fanecto 20%",
								" ",
								formatNaira(split.inspector)
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: "Accepting does not authorize property access. The landlord or agent must still approve before the visit is confirmed."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setAcceptOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							const r = await acceptInspection(id);
							if (!r.ok) {
								toast.error(r.error ?? "Could not accept.");
								return;
							}
							setAcceptOpen(false);
							toast.success("Accepted — waiting for property authorization");
						},
						children: "Accept inspection"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: declineOpen,
				onOpenChange: setDeclineOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Decline inspection?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "This will notify the client that you cannot take the appointment. If payment was already made, payment status will show as under review."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setDeclineOpen(false),
						children: "Keep request"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: async () => {
							const r = await declineInspection(id);
							if (!r.ok) {
								toast.error(r.error ?? "Could not decline.");
								return;
							}
							setDeclineOpen(false);
							toast.success("Inspection declined");
						},
						children: "Decline inspection"
					})] })
				] })
			}),
			showReport ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-4 p-4 sm:p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-medium",
							children: "Inspection report"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: isDone ? "Submitted — read only" : `Section ${section + 1} of ${sections.length}: ${sections[section]}`
						})] }), !isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							onClick: handleSaveDraft,
							children: "Save progress"
						}) : null]
					}),
					!isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1 overflow-x-auto pb-1",
						children: sections.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSection(i),
							className: cn("shrink-0 rounded-full px-3 py-1.5 text-xs font-medium", i === section ? "bg-primary text-primary-foreground" : "bg-secondary"),
							children: s
						}, s))
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							(isDone || section === 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									!isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Property basics"
									}),
									isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Property basics"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Property type",
										value: report.propertyType,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("propertyType", v),
										options: [
											"Self-contained",
											"Mini-flat",
											"1 bedroom",
											"2 bedroom",
											"3 bedroom",
											"Duplex",
											"Other"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "General condition",
										value: report.generalCondition,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("generalCondition", v),
										options: [
											"Excellent",
											"Good",
											"Fair",
											"Poor"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Condition matches listing",
										value: report.matchesListing,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("matchesListing", v),
										options: [
											"Yes",
											"Partially",
											"No"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Property accessible during inspection",
										value: report.accessible,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("accessible", v),
										options: ["Yes", "No"]
									})
								]
							}),
							(isDone || section === 1) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Water"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Running water",
										value: report.water?.status,
										onChange: (v) => !isDone && setField("water.status", v)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Water source",
										value: report.water?.source,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("water.source", v),
										options: [
											"Borehole",
											"Public supply",
											"Well",
											"Water tank",
											"Other"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Availability",
										value: report.water?.availability,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("water.availability", v),
										options: [
											"Consistent",
											"Intermittent",
											"Unavailable"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Water pressure",
										value: report.water?.pressure,
										onChange: (v) => !isDone && setField("water.pressure", v)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Water notes" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										className: "mt-1",
										disabled: isDone,
										value: report.water?.notes ?? "",
										onChange: (e) => setField("water.notes", e.target.value)
									})] })
								]
							}),
							(isDone || section === 2) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Electricity"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Electricity available",
										value: report.electricity?.available,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("electricity.available", v),
										options: ["Yes", "No"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Power condition observed",
										value: report.electricity?.condition,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("electricity.condition", v),
										options: [
											"Good",
											"Fair",
											"Poor"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Backup power",
										value: report.electricity?.backup,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("electricity.backup", v),
										options: [
											"Generator",
											"Inverter",
											"Solar",
											"None",
											"Other"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Meter",
										value: report.electricity?.meter,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("electricity.meter", v),
										options: [
											"Prepaid",
											"Postpaid",
											"Unknown"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Electrical fittings",
										value: report.electricity?.fittings,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("electricity.fittings", v),
										options: [
											"Good",
											"Fair",
											"Poor"
										]
									})
								]
							}),
							(isDone || section === 3) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-medium",
									children: "Interior"
								}), [
									"living",
									"bedroom",
									"kitchen",
									"bathroom"
								].map((area) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border p-3 space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-medium capitalize",
										children: area
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Condition",
										value: report.interior?.[area]?.condition,
										readOnly: isDone,
										onChange: (v) => !isDone && setField(`int.${area}.condition`, v)
									})]
								}, area))]
							}),
							(isDone || section === 4) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Environment"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Drainage",
										value: report.environment?.drainage,
										onChange: (v) => !isDone && setField("env.drainage", v),
										options: [
											"Good",
											"Fair",
											"Poor",
											"Not assessed"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Road / access",
										value: report.environment?.roadAccess,
										onChange: (v) => !isDone && setField("env.roadAccess", v),
										options: [
											"Good",
											"Fair",
											"Poor"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Flooding signs observed",
										value: report.environment?.floodingSigns,
										onChange: (v) => !isDone && setField("env.floodingSigns", v),
										options: [
											"Yes",
											"No",
											"Unknown"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Noise",
										value: report.environment?.noise,
										onChange: (v) => !isDone && setField("env.noise", v),
										options: [
											"Low",
											"Moderate",
											"High"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "General environment",
										value: report.environment?.general,
										onChange: (v) => !isDone && setField("env.general", v),
										options: [
											"Good",
											"Fair",
											"Poor"
										]
									})
								]
							}),
							(isDone || section === 5) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Security & access"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Property access",
										value: report.security?.access,
										onChange: (v) => !isDone && setField("sec.access", v),
										options: [
											"Easy",
											"Moderate",
											"Difficult"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Gate / security observed",
										value: report.security?.gate,
										onChange: (v) => !isDone && setField("sec.gate", v),
										options: [
											"Good",
											"Fair",
											"Poor",
											"None"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "General surroundings",
										value: report.security?.surroundings,
										onChange: (v) => !isDone && setField("sec.surroundings", v),
										options: [
											"Quiet",
											"Moderate activity",
											"Busy"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Security features observed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										className: "mt-1",
										disabled: isDone,
										value: report.security?.featuresObserved ?? "",
										onChange: (e) => setField("sec.featuresObserved", e.target.value),
										placeholder: "What you observed only — not a security certification."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChoiceRow, {
										label: "Who was present?",
										value: report.presentDuring,
										readOnly: isDone,
										onChange: (v) => !isDone && setField("presentDuring", v),
										options: [
											"Landlord",
											"Agent",
											"Caretaker",
											"Other"
										]
									})
								]
							}),
							(isDone || section === 6) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Overall notes & evidence"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Overall inspection notes (required)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										className: "mt-1 min-h-28",
										disabled: isDone,
										value: report.notes,
										onChange: (e) => setField("notes", e.target.value),
										placeholder: "Anything important that does not fit the checklist."
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Visible issues (comma-separated)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "mt-1",
										disabled: isDone,
										value: report.visibleIssues.join(", "),
										onChange: (e) => setReport((r) => ({
											...r,
											visibleIssues: e.target.value.split(",").map((x) => x.trim()).filter(Boolean)
										}))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Inspection photos" }),
											!isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "file",
												accept: "image/jpeg,image/png,image/webp,image/jpg",
												multiple: true,
												className: "mt-1 cursor-pointer",
												onChange: (e) => {
													Array.from(e.target.files ?? []).forEach((file) => {
														const url = URL.createObjectURL(file);
														setReport((r) => ({
															...r,
															evidence: [...r.evidence, url]
														}));
													});
													e.target.value = "";
												}
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2 flex flex-wrap gap-2",
												children: [report.evidence.map((url) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "relative",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: url,
														alt: "",
														className: "size-20 rounded-lg object-cover"
													}), !isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "absolute -right-1 -top-1 rounded-full bg-destructive px-1.5 text-xs text-destructive-foreground",
														onClick: () => setReport((r) => ({
															...r,
															evidence: r.evidence.filter((x) => x !== url)
														})),
														children: "×"
													}) : null]
												}, url)), report.evidence.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-muted-foreground",
													children: "No photos yet"
												}) : null]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
												className: "mt-3 block",
												children: "Inspection video (max 1)"
											}),
											!isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "file",
												accept: "video/*",
												className: "mt-1 cursor-pointer",
												onChange: (e) => {
													const file = e.target.files?.[0];
													if (file) {
														const url = URL.createObjectURL(file);
														setReport((r) => ({
															...r,
															videoUrl: url
														}));
													}
													e.target.value = "";
												}
											}) : null,
											report.videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "relative mt-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
													src: report.videoUrl,
													controls: true,
													className: "max-h-48 w-full rounded-xl"
												}), !isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													type: "button",
													size: "sm",
													variant: "outline",
													className: "mt-1",
													onClick: () => setReport((r) => ({
														...r,
														videoUrl: void 0
													})),
													children: "Remove video"
												}) : null]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm text-muted-foreground",
												children: "No video"
											})
										]
									})
								]
							}),
							(isDone || section === 7) && !isDone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-medium",
										children: "Review before submission"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "space-y-2 text-sm",
										children: [
											["Property basics", !!report.generalCondition],
											["Water", !!report.water?.status],
											["Electricity", !!report.electricity?.available],
											["Notes", !!report.notes?.trim()]
										].map(([label, ok]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: "flex justify-between rounded-lg bg-secondary/50 px-3 py-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: ok ? "text-primary" : "text-muted-foreground",
												children: ok ? "Complete" : "Needs attention"
											})]
										}, String(label)))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "This report records what the inspector physically observed at the property. It is not a legal title search, ownership confirmation, or government record verification."
									})
								]
							}),
							isDone && inspection.report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 border-t pt-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											"Submitted",
											" ",
											inspection.submittedAt ? formatDateTime(inspection.submittedAt) : inspection.report.completedAt ? formatDateTime(inspection.report.completedAt) : ""
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm whitespace-pre-wrap",
										children: inspection.report.notes
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: INSPECTION_DISCLAIMER
									})
								]
							}) : null
						]
					}),
					!isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sticky bottom-0 flex flex-wrap gap-2 border-t bg-card pt-3",
						children: [
							section > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setSection((s) => s - 1),
								children: "Back"
							}) : null,
							section < sections.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => setSection((s) => s + 1),
								children: "Continue"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => setSubmitOpen(true),
								children: "Submit inspection report"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => setShowReport(false),
								children: "Close"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setShowReport(false),
						children: "Close"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: submitOpen,
				onOpenChange: setSubmitOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Submit inspection report?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "list-disc space-y-1 pl-5 text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The inspection will be marked as completed." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "The report will become available to the client." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your inspection payout will become eligible for processing according to Fanecto's payout terms." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Submitted information is treated as the final report." })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setSubmitOpen(false),
						children: "Go back"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleSubmit,
						children: "Submit report"
					})] })
				] })
			})
		]
	});
}
var SplitComponent = function Comp() {
	const { id } = Route$5.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["inspector"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, { id })
	});
};
//#endregion
export { SplitComponent as component };
