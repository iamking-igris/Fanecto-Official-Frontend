import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira, p as formatDateTime } from "./store-CG2WkcED.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { i as PropertyPill } from "./status-pill-ARb55Gk4.mjs";
import { t as RoleGate } from "./role-gate-DAI3xFie.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties-Ctq2LEsq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Page() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["landlord"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
	});
}
function View() {
	const user = useCurrentFanectoUser();
	const rows = useFanecto((s) => s.properties.filter((p) => p.landlordId === user?.id));
	const history = useFanecto((s) => s.availabilityChanges);
	const users = useFanecto((s) => s.users);
	const updatePropertyStatus = useFanecto((s) => s.updatePropertyStatus);
	const updateAvailability = useFanecto((s) => s.updateAvailability);
	const [editId, setEditId] = (0, import_react.useState)(null);
	const [nextAvail, setNextAvail] = (0, import_react.useState)("");
	const [reason, setReason] = (0, import_react.useState)("");
	const editing = rows.find((p) => p.id === editId);
	const total = editing ? editing.totalUnits ?? 1 : 1;
	const prev = editing ? editing.availableUnits ?? total : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Inventory",
				title: "Properties",
				description: "List directly. Agents are optional. Update unit availability anytime — changes are logged.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/landlord/properties/new",
						children: "New listing"
					})
				})
			}),
			rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No properties yet.",
				body: "Add a home. You can list it yourself or authorise a verified agent later.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/landlord/properties/new",
						children: "List a property"
					})
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: rows.map((p) => {
					const t = p.totalUnits ?? 1;
					const a = p.availableUnits ?? t;
					const o = t - a;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface space-y-3 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: p.images[0],
									alt: "",
									className: "hidden size-14 rounded-lg object-cover sm:block"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/landlord/properties/$id",
										params: { id: p.id },
										className: "font-medium hover:text-primary",
										children: p.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											p.area,
											" · ",
											formatNaira(p.annualRent),
											p.agentId ? " · agent-assisted" : " · listed directly"
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyPill, { status: p.status }),
									p.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: async () => {
											const res = await updatePropertyStatus(p.id, "unavailable");
											if (res.ok) toast.success("Listing paused.");
											else toast.error(res.error ?? "Could not pause the listing.");
										},
										children: "Mark unavailable"
									}) : p.status === "unavailable" || p.status === "draft" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: async () => {
											const res = await updatePropertyStatus(p.id, "published");
											if (res.ok) toast.success("Listing published.");
											else toast.error(res.error ?? "Could not publish the listing.");
										},
										children: "Publish"
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "secondary",
										onClick: () => {
											setEditId(p.id);
											setNextAvail(String(a));
											setReason("");
										},
										children: "Update units"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-4 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Total ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-foreground",
									children: t
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Available ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-foreground",
									children: a
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Occupied ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-foreground",
									children: o
								})] })
							]
						})]
					}, p.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-medium",
					children: "Availability history"
				}), history.filter((h) => rows.some((r) => r.id === h.propertyId)).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No availability changes yet. Updates appear here after you confirm."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: history.filter((h) => rows.some((r) => r.id === h.propertyId)).slice(0, 12).map((h) => {
						const prop = rows.find((r) => r.id === h.propertyId);
						const actor = users.find((u) => u.id === h.actorId);
						const delta = h.newAvailable - h.previousAvailable;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl bg-card px-4 py-3 text-sm shadow-[var(--shadow-border)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-baseline justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: prop?.title ?? h.propertyId
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: formatDateTime(h.createdAt)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-muted-foreground",
								children: [
									actor?.displayName ?? "Someone",
									" · ",
									h.previousAvailable,
									" → ",
									h.newAvailable,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "tabular-nums",
										children: [
											"(",
											delta > 0 ? `+${delta}` : delta,
											" units)"
										]
									}),
									h.reason ? ` · ${h.reason}` : ""
								]
							})]
						}, h.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(editId),
				onOpenChange: (o) => !o && setEditId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Update availability" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: editing ? `You're changing available units on “${editing.title}” from ${prev} to a new number (total units: ${total}).` : "Update available units." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "avail",
								children: "Available units"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "avail",
								type: "number",
								min: 0,
								max: total,
								className: "mt-1.5",
								value: nextAvail,
								onChange: (e) => setNextAvail(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "reason",
								children: "Reason (optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "reason",
								className: "mt-1.5",
								value: reason,
								onChange: (e) => setReason(e.target.value),
								placeholder: "e.g. Unit 3 rented off-platform"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									"Occupied will show as ",
									total - Math.max(0, Math.min(total, Number(nextAvail) || 0)),
									"."
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setEditId(null),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							if (!editId) return;
							const res = await updateAvailability(editId, Number(nextAvail), reason || void 0);
							if (!res.ok) toast.error(res.error ?? "Could not update availability.");
							else {
								toast.success("Availability updated.");
								setEditId(null);
							}
						},
						children: "Confirm update"
					})] })
				] })
			})
		]
	});
}
//#endregion
export { Page as component };
