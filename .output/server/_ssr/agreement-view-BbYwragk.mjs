import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, p as formatDateTime } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Checkbox } from "./checkbox-BxvA-7F0.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, s as DialogTrigger, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-tmMPJhlR.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { t as AgreementPill } from "./status-pill-VplHerQ-.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agreement-view-BbYwragk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AgreementCompose({ role }) {
	const user = useCurrentFanectoUser();
	const draftAgreement = useFanecto((s) => s.draftAgreement);
	const counterparts = useFanecto((s) => s.users.filter((u) => role === "landlord" ? u.role === "agent" && u.verificationStatus === "verified" : u.role === "landlord"));
	const properties = useFanecto((s) => s.properties.filter((p) => role === "landlord" ? p.landlordId === user?.id : p.agentId === user?.id || p.landlordId === user?.id));
	const [open, setOpen] = (0, import_react.useState)(false);
	const [otherId, setOtherId] = (0, import_react.useState)(counterparts[0]?.id ?? "");
	const [value, setValue] = (0, import_react.useState)("5");
	const [selected, setSelected] = (0, import_react.useState)([]);
	const [responsibilities, setResponsibilities] = (0, import_react.useState)("Agent markets covered properties, handles seeker enquiries and coordinates inspections. Landlord remains the contracting party.");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "sm",
				children: "New agreement"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90vh] overflow-y-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Draft commission terms" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Both parties must accept before this becomes active. Fanecto records the agreement; this frontend does not settle the commission." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: role === "landlord" ? "Verified agent" : "Landlord" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: otherId,
						onValueChange: setOtherId,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							className: "mt-1.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: counterparts.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: u.id,
							children: u.displayName
						}, u.id)) })]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Commission (%)" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value,
							onChange: (e) => setValue(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: "Not a locked rate — you negotiate this."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "text-sm font-medium",
						children: "Properties covered"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 space-y-2",
						children: properties.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
								checked: selected.includes(p.id),
								onCheckedChange: (c) => setSelected((prev) => c ? [...prev, p.id] : prev.filter((id) => id !== p.id))
							}), p.title]
						}, p.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Responsibilities" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						className: "mt-1.5",
						value: responsibilities,
						onChange: (e) => setResponsibilities(e.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							if (!user || !otherId) return;
							const res = await draftAgreement({
								landlordId: role === "landlord" ? user.id : otherId,
								agentId: role === "agent" ? user.id : otherId,
								propertyIds: selected,
								commissionType: "percent",
								commissionValue: Number(value) || 0,
								paymentBasis: "On rent collected through Fanecto for covered properties",
								paymentTiming: "After the rental payment is captured",
								responsibilities,
								additionalTerms: "Fanecto records these terms. Commission settlement architecture is an open decision and is not executed here.",
								startDate: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)
							});
							if (!res.ok) {
								toast.error(res.error ?? "Could not send the agreement.");
								return;
							}
							toast.success("Agreement sent. Waiting on the other party.");
							setOpen(false);
						},
						children: "Send for acceptance"
					})
				]
			})]
		})]
	});
}
function AgreementList({ role }) {
	const user = useCurrentFanectoUser();
	const agreements = useFanecto((s) => s.agreements.filter((a) => {
		if (role === "admin") return true;
		if (role === "landlord") return a.landlordId === user?.id;
		return a.agentId === user?.id;
	}));
	const users = useFanecto((s) => s.users);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-center justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Agreements"
			}), role !== "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgreementCompose, { role }) : null]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 text-sm text-muted-foreground",
			children: "Both parties must accept before an agreement becomes active. Fanecto records the terms; this frontend does not settle commission."
		}),
		agreements.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "No agreements yet. Draft terms when both sides are ready."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3",
			children: agreements.map((a) => {
				const landlord = users.find((u) => u.id === a.landlordId);
				const agent = users.find((u) => u.id === a.agentId);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AgreementLink, {
					role,
					id: a.id,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-medium",
						children: [
							landlord?.displayName,
							" · ",
							agent?.displayName
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							a.commissionValue,
							a.commissionType === "percent" ? "%" : " ₦",
							" · v",
							a.version
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgreementPill, { status: a.status })]
				}) }, a.id);
			})
		})
	] });
}
function AgreementLink({ role, id, children }) {
	const className = "flex items-center justify-between rounded-xl bg-card p-4 shadow-[var(--shadow-border)]";
	if (role === "landlord") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/landlord/agreements/$id",
		params: { id },
		className,
		children
	});
	if (role === "agent") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/agent/agreements/$id",
		params: { id },
		className,
		children
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/admin/agreements/$id",
		params: { id },
		className,
		children
	});
}
function AgreementDetail({ id, role }) {
	const agreement = useFanecto((s) => s.agreements.find((a) => a.id === id));
	const users = useFanecto((s) => s.users);
	const properties = useFanecto((s) => s.properties);
	const user = useCurrentFanectoUser();
	const acceptAgreement = useFanecto((s) => s.acceptAgreement);
	const rejectAgreement = useFanecto((s) => s.rejectAgreement);
	const endAgreement = useFanecto((s) => s.endAgreement);
	const proposeAgreementChange = useFanecto((s) => s.proposeAgreementChange);
	const [counter, setCounter] = (0, import_react.useState)("");
	if (!agreement) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Agreement not found." });
	const landlord = users.find((u) => u.id === agreement.landlordId);
	const agent = users.find((u) => u.id === agreement.agentId);
	const covered = properties.filter((p) => agreement.propertyIds.includes(p.id));
	const canAct = user && (user.id === agreement.landlordId || user.id === agreement.agentId) && agreement.status !== "ended" && agreement.status !== "rejected";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "space-y-4 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-2xl",
					children: "Commission agreement"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgreementPill, { status: agreement.status })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					landlord?.displayName,
					" and ",
					agent?.displayName
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid gap-3 text-sm sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs text-muted-foreground",
						children: "Commission"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", { children: [
						agreement.commissionValue,
						agreement.commissionType === "percent" ? "%" : "",
						" · ",
						agreement.paymentBasis
					] })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-xs text-muted-foreground",
						children: "Timing"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: agreement.paymentTiming })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs text-muted-foreground",
							children: "Properties"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: covered.map((p) => p.title).join("; ") || "None linked" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs text-muted-foreground",
							children: "Responsibilities"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: agreement.responsibilities })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs text-muted-foreground",
							children: "Additional terms"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: agreement.additionalTerms })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Landlord accepted: ",
					agreement.landlordAccepted ? "yes" : "no",
					" · Agent accepted:",
					" ",
					agreement.agentAccepted ? "yes" : "no",
					" · Version ",
					agreement.version
				]
			}),
			canAct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							const r = await acceptAgreement(agreement.id, user.id);
							if (!r.ok) toast.error(r.error ?? "Could not accept.");
							else toast.success("Acceptance recorded.");
						},
						children: "Accept"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: async () => {
							const r = await rejectAgreement(agreement.id, user.id, "Declined");
							if (!r.ok) toast.error(r.error ?? "Could not reject.");
							else toast.success("Rejected.");
						},
						children: "Reject"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: async () => {
							const r = await endAgreement(agreement.id, user.id);
							if (!r.ok) toast.error(r.error ?? "Could not end the agreement.");
							else toast.success("Agreement ended.");
						},
						children: "End"
					})
				]
			}) : null,
			canAct ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 rounded-xl bg-secondary p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "counter",
					children: "Propose a different commission %"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "counter",
						value: counter,
						onChange: (e) => setCounter(e.target.value),
						placeholder: String(agreement.commissionValue)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: async () => {
							const n = Number(counter);
							if (!n) return;
							const r = await proposeAgreementChange(agreement.id, user.id, `Proposed ${n}% (was ${agreement.commissionValue}%)`, n);
							if (!r.ok) toast.error(r.error ?? "Could not propose a change.");
							else {
								toast.message("Change proposed. The other party must accept again.");
								setCounter("");
							}
						},
						children: "Propose"
					})]
				})]
			}) : null,
			role === "admin" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Admin view — actions are audited when used from operations tools."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-medium",
				children: "History"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-2 text-sm",
				children: agreement.history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-muted-foreground",
					children: [
						formatDateTime(h.at),
						" · ",
						users.find((u) => u.id === h.actorId)?.displayName,
						" · ",
						h.action,
						h.note ? ` — ${h.note}` : ""
					]
				}, i))
			})
		]
	});
}
//#endregion
export { AgreementList as n, AgreementDetail as t };
