import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira, p as formatDateTime } from "./_ssr/store-BosW5SSx.mjs";
import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./_ssr/button-Ca5uUffC.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { c as Route$1 } from "./_ssr/router-Cm_ruYGr.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./_ssr/dialog-DfqAVM-6.mjs";
import { t as Label } from "./_ssr/label---QV-ry4.mjs";
import { t as Textarea } from "./_ssr/textarea-B7oj93kz.mjs";
import { t as Input } from "./_ssr/input-DdwPoaIc.mjs";
import { i as PropertyPill } from "./_ssr/status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./_ssr/role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./_ssr/page-header-DJ4scXcT.mjs";
import { i as TabsTrigger$1, n as TabsContent$1, r as TabsList$1, t as Tabs$1 } from "./_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-CSs9XufR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Tabs = Tabs$1;
var TabsList = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsList$1, {
	ref,
	className: cn("inline-flex h-11 items-center justify-center rounded-full bg-secondary p-1 text-muted-foreground", className),
	...props
}));
TabsList.displayName = TabsList$1.displayName;
var TabsTrigger = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger$1, {
	ref,
	className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-[var(--shadow-border)]", className),
	...props
}));
TabsTrigger.displayName = TabsTrigger$1.displayName;
var TabsContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent$1, {
	ref,
	className: cn("mt-4 focus-visible:outline-none", className),
	...props
}));
TabsContent.displayName = TabsContent$1.displayName;
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["landlord"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
	});
}
function View() {
	const { id } = Route$1.useParams();
	const user = useCurrentFanectoUser();
	const property = useFanecto((s) => s.properties.find((p) => p.id === id));
	const history = useFanecto((s) => s.availabilityChanges.filter((h) => h.propertyId === id));
	const conversations = useFanecto((s) => s.conversations.filter((c) => c.propertyId === id && c.context === "rental"));
	const inspections = useFanecto((s) => s.inspections.filter((i) => i.propertyId === id));
	const payments = useFanecto((s) => s.payments.filter((p) => p.kind === "rental" && p.propertyId === id));
	const paymentRequests = useFanecto((s) => s.paymentRequests.filter((r) => r.propertyId === id));
	const users = useFanecto((s) => s.users);
	const updatePropertyStatus = useFanecto((s) => s.updatePropertyStatus);
	const updateAvailability = useFanecto((s) => s.updateAvailability);
	const createPaymentRequest = useFanecto((s) => s.createPaymentRequest);
	const [title, setTitle] = (0, import_react.useState)(property?.title ?? "");
	const [description, setDescription] = (0, import_react.useState)(property?.description ?? "");
	const [rent, setRent] = (0, import_react.useState)(String(property?.annualRent ?? ""));
	const [availOpen, setAvailOpen] = (0, import_react.useState)(false);
	const [nextAvail, setNextAvail] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("");
	const [payOpen, setPayOpen] = (0, import_react.useState)(false);
	const [tenantId, setTenantId] = (0, import_react.useState)("");
	const [periodStart, setPeriodStart] = (0, import_react.useState)("2027-01-01");
	const [periodEnd, setPeriodEnd] = (0, import_react.useState)("2027-12-31");
	const [dueDate, setDueDate] = (0, import_react.useState)("2026-12-20");
	const [notes, setNotes] = (0, import_react.useState)("");
	if (!property || property.landlordId !== user?.id) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Property not found or you do not manage it."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "outline",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/landlord/properties",
				children: "Back to properties"
			})
		})]
	});
	const total = property.totalUnits ?? 1;
	const available = property.availableUnits ?? total;
	const occupied = total - available;
	const inquiryTargets = (0, import_react.useMemo)(() => {
		const ids = /* @__PURE__ */ new Set();
		conversations.forEach((c) => c.participantIds.forEach((pid) => {
			if (pid !== user?.id) ids.add(pid);
		}));
		return users.filter((u) => ids.has(u.id));
	}, [
		conversations,
		users,
		user?.id
	]);
	const liveFee = Math.round((Number(rent) || property.annualRent) * .05);
	(Number(rent) || property.annualRent) + liveFee;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Property management",
				title: property.title,
				description: `${property.area}, ${property.city} · ${formatNaira(property.annualRent)}/year`,
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyPill, { status: property.status }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties/$id",
							params: { id: property.id },
							children: "Public view"
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "overview",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "flex h-auto flex-wrap gap-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "overview",
								children: "Overview"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "edit",
								children: "Edit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "units",
								children: "Units"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "inquiries",
								children: "Inquiries"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "inspections",
								children: "Inspections"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "payments",
								children: "Payments"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
								value: "activity",
								children: "Activity"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "overview",
						className: "mt-4 space-y-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: property.images[0],
								alt: "",
								className: "aspect-[4/3] w-full rounded-2xl object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Type"
										}),
										" · ",
										property.type
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Bedrooms"
										}),
										" · ",
										property.bedrooms
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground",
											children: "Units"
										}),
										" · ",
										available,
										" available of ",
										total,
										" (",
										occupied,
										" occupied)"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "line-clamp-4 text-muted-foreground",
										children: property.description
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [property.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: async () => {
												const res = await updatePropertyStatus(property.id, "unavailable");
												if (res.ok) toast.success("Listing paused.");
												else toast.error(res.error ?? "Could not pause the listing.");
											},
											children: "Pause listing"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											onClick: async () => {
												const res = await updatePropertyStatus(property.id, "published");
												if (res.ok) toast.success("Listing published.");
												else toast.error(res.error ?? "Could not publish the listing.");
											},
											children: "Publish"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "secondary",
											onClick: () => {
												setNextAvail(String(available));
												setAvailOpen(true);
											},
											children: "Update available units"
										})]
									})
								]
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "edit",
						className: "mt-4 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Title" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "mt-1.5",
										value: title,
										onChange: (e) => setTitle(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Annual rent (₦)" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										className: "mt-1.5",
										type: "number",
										value: rent,
										onChange: (e) => setRent(e.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-muted-foreground",
										children: "Fanecto’s 5% fee is only shown at rental checkout — not on this form."
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Description" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										className: "mt-1.5",
										rows: 5,
										value: description,
										onChange: (e) => setDescription(e.target.value)
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								toast.success("Changes saved for this session. Connect a backend to persist permanently.");
							},
							children: "Save changes"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "units",
						className: "mt-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Total units"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl",
											children: total
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Available"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl",
											children: available
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Occupied"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-display text-2xl",
											children: occupied
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => {
									setNextAvail(String(available));
									setAvailOpen(true);
								},
								children: "Update available units"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: "Availability history"
							}), history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: "No changes yet."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 space-y-2",
								children: history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-xl bg-secondary/50 px-3 py-2 text-sm",
									children: [
										h.previousAvailable,
										" → ",
										h.newAvailable,
										" · ",
										formatDateTime(h.createdAt),
										h.reason ? ` · ${h.reason}` : ""
									]
								}, h.id))
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "inquiries",
						className: "mt-4 space-y-3",
						children: conversations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No inquiries yet. When seekers message about this home, threads appear here."
						}) : conversations.map((c) => {
							const other = users.find((u) => c.participantIds.includes(u.id) && u.id !== user?.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card p-3 shadow-[var(--shadow-border)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: other?.displayName ?? "Seeker"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: ["Property inquiry · ", formatDateTime(c.updatedAt)]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "sm",
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/landlord/messages",
										search: { c: c.id },
										children: "Open chat"
									})
								})]
							}, c.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "inspections",
						className: "mt-4 space-y-3",
						children: inspections.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No inspections for this property yet."
						}) : inspections.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-card p-3 text-sm shadow-[var(--shadow-border)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium capitalize",
								children: i.status.replaceAll("_", " ")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Fee ",
									formatNaira(i.fee),
									" · chat ",
									i.chatUnlocked ? "unlocked" : "locked"
								]
							})]
						}, i.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "payments",
						className: "mt-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold",
									children: "Payment requests"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									onClick: () => {
										setTenantId(inquiryTargets[0]?.id ?? "");
										setPayOpen(true);
									},
									disabled: inquiryTargets.length === 0,
									children: "Send payment request"
								})]
							}),
							inquiryTargets.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Start a property inquiry chat first, then you can send a rental payment request to that seeker."
							}) : null,
							paymentRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No rental payment requests yet."
							}) : paymentRequests.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-card p-3 text-sm shadow-[var(--shadow-border)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-medium",
									children: [
										formatNaira(r.totalPayable),
										" · ",
										r.status.replaceAll("_", " ")
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Rent ",
										formatNaira(r.annualRent),
										" + Fanecto 5% ",
										formatNaira(r.fanectoFee),
										" · due ",
										r.dueDate
									]
								})]
							}, r.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-4 font-semibold",
								children: "Completed rentals"
							}), payments.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: "No completed rental payments on this property."
							}) : payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 rounded-xl bg-secondary/50 px-3 py-2 text-sm",
								children: [
									p.reference,
									" · ",
									formatNaira(p.grossRent),
									" + fee ",
									formatNaira(p.fanectoFee)
								]
							}, p.id))] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "activity",
						className: "mt-4 space-y-2 text-sm",
						children: [history.slice(0, 8).map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-lg bg-secondary/40 px-3 py-2",
							children: [
								"Availability ",
								h.previousAvailable,
								" → ",
								h.newAvailable,
								" · ",
								formatDateTime(h.createdAt)
							]
						}, h.id)), history.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "No activity yet."
						}) : null]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: availOpen,
				onOpenChange: setAvailOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Update available units" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
						"You are changing available units from ",
						available,
						" to a new number (total: ",
						total,
						"). Occupied = total − available."
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Available units" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							min: 0,
							max: total,
							className: "mt-1.5",
							value: nextAvail,
							onChange: (e) => setNextAvail(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Reason (optional)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value: reason,
							onChange: (e) => setReason(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setAvailOpen(false),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							const res = await updateAvailability(property.id, Number(nextAvail), reason || void 0);
							if (!res.ok) toast.error(res.error ?? "Could not update availability.");
							else {
								toast.success("Availability updated.");
								setAvailOpen(false);
							}
						},
						children: "Confirm update"
					})] })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: payOpen,
				onOpenChange: setPayOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90vh] overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Send rental payment request" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Fanecto fee is 5% of annual rent and is shown before the tenant pays. Agent commission only if you enter an agreed amount." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Tenant" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									className: "mt-1.5 flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
									value: tenantId,
									onChange: (e) => setTenantId(e.target.value),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Select seeker…"
									}), inquiryTargets.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: u.id,
										children: u.displayName
									}, u.id))]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Period start" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "date",
										className: "mt-1.5",
										value: periodStart,
										onChange: (e) => setPeriodStart(e.target.value)
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Period end" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "date",
										className: "mt-1.5",
										value: periodEnd,
										onChange: (e) => setPeriodEnd(e.target.value)
									})] })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Due date" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "date",
									className: "mt-1.5",
									value: dueDate,
									onChange: (e) => setDueDate(e.target.value)
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Notes (optional)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									className: "mt-1.5",
									value: notes,
									onChange: (e) => setNotes(e.target.value),
									rows: 2
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl bg-secondary/50 p-3 text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Annual rent: ", formatNaira(property.annualRent)] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Fanecto fee (5%): ", formatNaira(Math.round(property.annualRent * .05))] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold",
											children: ["Total payable: ", formatNaira(Math.round(property.annualRent * 1.05))]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setPayOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: async () => {
								if (!tenantId) {
									toast.error("Select a tenant.");
									return;
								}
								const res = await createPaymentRequest({
									propertyId: property.id,
									toUserId: tenantId,
									periodStart,
									periodEnd,
									annualRent: property.annualRent,
									notes: notes || void 0,
									dueDate
								});
								if (!res.ok) toast.error(res.error ?? "Could not send the request.");
								else {
									toast.success("Payment request sent.");
									setPayOpen(false);
								}
							},
							children: "Send payment request"
						})] })
					]
				})
			})
		]
	});
}
//#endregion
export { Page as component };
