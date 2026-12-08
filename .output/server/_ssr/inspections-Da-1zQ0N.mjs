import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira, p as formatDateTime } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { n as InspectionPill } from "./status-pill-VplHerQ-.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inspections-Da-1zQ0N.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function View() {
	const user = useCurrentFanectoUser();
	const properties = useFanecto((s) => s.properties.filter((p) => p.agentId === user?.id));
	const propertyIds = new Set(properties.map((p) => p.id));
	const inspections = useFanecto((s) => s.inspections.filter((i) => propertyIds.has(i.propertyId)));
	const users = useFanecto((s) => s.users);
	const approve = useFanecto((s) => s.approvePropertyAccess);
	const decline = useFanecto((s) => s.declinePropertyAccess);
	const suggestTime = useFanecto((s) => s.suggestInspectionTime);
	const [declineId, setDeclineId] = (0, import_react.useState)(null);
	const [selectedId, setSelectedId] = (0, import_react.useState)(null);
	const pendingAuth = inspections.filter((i) => i.status === "awaiting_property_authorization" && i.propertyAuthorizationStatus === "pending");
	const others = inspections.filter((i) => !pendingAuth.some((p) => p.id === i.id));
	const selected = inspections.find((i) => i.id === selectedId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Managed listings",
				title: "Inspections",
				description: "Authorize inspector access on homes you manage. Approving does not hire the inspector — it only allows the scheduled visit on that listing."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "Access requests"
				}), pendingAuth.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No pending access requests on your managed listings."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: pendingAuth.map((i) => {
						const p = properties.find((x) => x.id === i.propertyId);
						const inspector = users.find((u) => u.id === i.inspectorId);
						const client = users.find((u) => u.id === i.seekerId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "space-y-3 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold uppercase tracking-[0.12em] text-primary",
											children: "Inspection access requested"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-medium",
											children: p?.title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm text-muted-foreground",
											children: [
												p?.area,
												", ",
												p?.city
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-2 text-sm sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: "Inspector"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-medium",
												children: inspector?.displayName
											}),
											inspector?.rating != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-muted-foreground",
												children: ["★ ", inspector.rating]
											}) : null
										] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Requested"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium",
											children: i.scheduledAt ? formatDateTime(i.scheduledAt) : "—"
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Client"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium",
											children: client?.displayName
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: "Inspection fee (client pays)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium tabular-nums",
											children: formatNaira(i.fee)
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "You are the authorized agent on this listing. Approving authorizes this inspector for this appointment only."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											onClick: async () => {
												const r = await approve(i.id);
												if (!r.ok) toast.error(r.error ?? "Could not approve access");
												else toast.success("Access approved — inspection confirmed");
											},
											children: "Approve access"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "outline",
											onClick: () => setDeclineId(i.id),
											children: "Decline access"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											size: "sm",
											variant: "ghost",
											onClick: () => {
												const next = /* @__PURE__ */ new Date();
												next.setDate(next.getDate() + 2);
												next.setHours(14, 0, 0, 0);
												suggestTime(i.id, next.toISOString());
												toast.success("Suggested another time — waiting for confirmation");
											},
											children: "Suggest another time"
										}),
										p ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "sm",
											variant: "ghost",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/properties/$id",
												params: { id: p.id },
												children: "View property"
											})
										}) : null
									]
								})
							]
						}, i.id);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-medium",
						children: "All inspections on your listings"
					}),
					inspections.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
						title: "No inspections on your listings",
						body: "When a seeker books a visit on a home you manage, it appears here."
					}) : others.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No other inspections."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: others.map((i) => {
							const p = properties.find((x) => x.id === i.propertyId);
							const inspector = users.find((u) => u.id === i.inspectorId);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedId(i.id === selectedId ? null : i.id),
								className: "flex w-full flex-wrap items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 text-left shadow-[var(--shadow-border)] transition-colors hover:bg-secondary/40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm font-medium",
										children: p?.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											inspector?.displayName,
											" ·",
											" ",
											i.scheduledAt ? formatDateTime(i.scheduledAt) : "—",
											i.propertyAuthorizationStatus === "approved" ? " · Access authorized" : ""
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: i.status })]
							}) }, i.id);
						})
					}),
					selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "space-y-2 p-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: properties.find((p) => p.id === selected.propertyId)?.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-muted-foreground",
								children: [
									"Status: ",
									selected.status,
									selected.propertyAuthorizationStatus ? ` · Auth: ${selected.propertyAuthorizationStatus}` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/properties/$id",
									params: { id: selected.propertyId },
									children: "View property"
								})
							})
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!declineId,
				onOpenChange: (o) => !o && setDeclineId(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Decline inspection access?" }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "The inspector will not be authorized to access this property for this inspection. The client will be notified that the inspection cannot proceed."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => setDeclineId(null),
						children: "Keep request"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						onClick: async () => {
							if (declineId) {
								const r = await decline(declineId);
								if (!r.ok) toast.error(r.error ?? "Could not decline access");
								else toast.success("Access declined");
								setDeclineId(null);
							}
						},
						children: "Decline access"
					})] })
				] })
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["agent"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
