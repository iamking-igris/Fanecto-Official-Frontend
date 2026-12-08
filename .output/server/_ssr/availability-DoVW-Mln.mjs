import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SheetHeader, i as SheetContent, o as SheetTitle, r as Sheet } from "./router-CbD0nihp.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { a as countConfiguredDays, d as resolveAvailability, f as validateSlot, i as canOpenAvailability, l as isDuplicateArea, n as DAY_LABELS, o as countSlots, r as DAY_SHORT, s as formatSlot, t as DAY_KEYS, u as normalizeAreaName } from "./inspector-availability-BiDXdi-6.mjs";
import { t as Switch } from "./switch-bTtMeABZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/availability-DoVW-Mln.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function nid() {
	return `slot-${Math.random().toString(36).slice(2, 9)}`;
}
function AvailabilityCenter() {
	const user = useCurrentFanectoUser();
	const saveInspectorAvailability = useFanecto((s) => s.saveInspectorAvailability);
	const setInspectorAvailabilityStatus = useFanecto((s) => s.setInspectorAvailabilityStatus);
	const cfg = (0, import_react.useMemo)(() => resolveAvailability(user), [user]);
	const [selectedDay, setSelectedDay] = (0, import_react.useState)("mon");
	const [areaInput, setAreaInput] = (0, import_react.useState)("");
	const [slotEditor, setSlotEditor] = (0, import_react.useState)({
		open: false,
		day: "mon"
	});
	const [start, setStart] = (0, import_react.useState)("09:00");
	const [end, setEnd] = (0, import_react.useState)("12:00");
	const [slotError, setSlotError] = (0, import_react.useState)(null);
	const [copyOpen, setCopyOpen] = (0, import_react.useState)(false);
	const [copyTargets, setCopyTargets] = (0, import_react.useState)([]);
	const [saving, setSaving] = (0, import_react.useState)(false);
	if (!user) return null;
	const day = cfg.week[selectedDay];
	const configuredDays = countConfiguredDays(cfg.week);
	const totalSlots = countSlots(cfg.week);
	const gate = canOpenAvailability(cfg);
	const displayStatus = cfg.status === "open" && gate.ok ? "open" : cfg.status === "paused" ? "paused" : "not_configured";
	const isBlankSetup = configuredDays === 0 && cfg.serviceAreas.length === 0 && cfg.status !== "open";
	async function persistWeek(dayKey, nextDay) {
		setSaving(true);
		try {
			const res = await saveInspectorAvailability({
				week: {
					...cfg.week,
					[dayKey]: nextDay
				},
				serviceAreas: cfg.serviceAreas,
				status: cfg.status === "not_configured" && (nextDay.mode === "available" || cfg.serviceAreas.length) ? "paused" : cfg.status
			});
			if (!res.ok) toast.error(res.error ?? "Could not save");
			else toast.success("Schedule updated");
		} finally {
			setSaving(false);
		}
	}
	function openSlotEditor(d, editing) {
		setSlotEditor({
			open: true,
			day: d,
			editing
		});
		setStart(editing?.start ?? "09:00");
		setEnd(editing?.end ?? "12:00");
		setSlotError(null);
	}
	function saveSlot() {
		const d = slotEditor.day;
		const existing = cfg.week[d].slots ?? [];
		const v = validateSlot(start, end, existing, slotEditor.editing?.id);
		if (!v.ok) {
			setSlotError(v.error);
			return;
		}
		let slots;
		if (slotEditor.editing) slots = existing.map((s) => s.id === slotEditor.editing.id ? {
			...s,
			start,
			end
		} : s);
		else slots = [...existing, {
			id: nid(),
			start,
			end
		}];
		slots = [...slots].sort((a, b) => a.start.localeCompare(b.start));
		persistWeek(d, {
			mode: "available",
			slots
		});
		setSlotEditor({
			open: false,
			day: d
		});
	}
	function removeSlot(d, id) {
		const slots = (cfg.week[d].slots ?? []).filter((s) => s.id !== id);
		persistWeek(d, {
			mode: slots.length ? "available" : "unconfigured",
			slots
		});
	}
	function markUnavailable(d) {
		const current = cfg.week[d];
		persistWeek(d, {
			mode: "unavailable",
			slots: current.slots ?? []
		});
	}
	function reenableDay(d) {
		const current = cfg.week[d];
		if ((current.slots ?? []).length > 0) persistWeek(d, {
			mode: "available",
			slots: current.slots
		});
		else {
			persistWeek(d, {
				mode: "unconfigured",
				slots: []
			});
			openSlotEditor(d);
		}
	}
	async function addArea() {
		const name = normalizeAreaName(areaInput);
		if (!name) {
			toast.error("Enter an area name");
			return;
		}
		if (isDuplicateArea(name, cfg.serviceAreas)) {
			toast.error("That area is already on your list");
			return;
		}
		const res = await saveInspectorAvailability({
			serviceAreas: [...cfg.serviceAreas, name],
			week: cfg.week,
			status: cfg.status === "not_configured" ? "paused" : cfg.status
		});
		if (!res.ok) toast.error(res.error ?? "Could not save");
		else {
			toast.success("Service area added");
			setAreaInput("");
		}
	}
	async function removeArea(name) {
		const res = await saveInspectorAvailability({
			serviceAreas: cfg.serviceAreas.filter((a) => a !== name),
			week: cfg.week,
			status: cfg.status
		});
		if (!res.ok) toast.error(res.error ?? "Could not save");
		else toast.success("Service area removed");
	}
	async function toggleOpen(next) {
		if (next) {
			const res = await setInspectorAvailabilityStatus("open");
			if (!res.ok) {
				toast.error(res.error ?? "Finish setup first");
				document.getElementById("schedule-section")?.scrollIntoView({ behavior: "smooth" });
				return;
			}
			toast.success("You're open for new inspection requests");
		} else {
			const res = await setInspectorAvailabilityStatus("paused");
			if (!res.ok) toast.error(res.error ?? "Could not update");
			else toast.message("Availability paused — your schedule is saved");
		}
	}
	async function copyToDays() {
		if (!copyTargets.length) {
			toast.error("Choose at least one day");
			return;
		}
		const source = cfg.week[selectedDay];
		if (source.mode !== "available" || !source.slots.length) {
			toast.error("Select a day with hours to copy");
			return;
		}
		const week = { ...cfg.week };
		for (const t of copyTargets) {
			if (t === selectedDay) continue;
			week[t] = {
				mode: "available",
				slots: source.slots.map((s) => ({
					...s,
					id: nid()
				}))
			};
		}
		const res = await saveInspectorAvailability({
			week,
			serviceAreas: cfg.serviceAreas,
			status: cfg.status
		});
		if (!res.ok) toast.error(res.error ?? "Could not copy");
		else {
			toast.success("Hours copied");
			setCopyOpen(false);
			setCopyTargets([]);
		}
	}
	const statusCopy = displayStatus === "open" ? {
		label: "Open for new inspections",
		body: "Your availability is enabled. Students can contact you about inspections in the areas you serve."
	} : displayStatus === "paused" ? {
		label: "Paused",
		body: "Your saved schedule is preserved, but you're currently not accepting new inspection requests."
	} : {
		label: "Not configured",
		body: "Set up your schedule and service areas before opening availability."
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-8 pb-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Inspector",
				title: "Availability",
				description: "Manage your inspection hours and the areas you serve."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: cn("rounded-2xl border p-4 sm:p-5", displayStatus === "open" ? "border-emerald-200 bg-emerald-50/60" : displayStatus === "paused" ? "border-amber-200 bg-amber-50/50" : "border-border bg-card"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-display text-xl font-medium",
								children: statusCopy.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 max-w-xl text-sm text-muted-foreground",
								children: statusCopy.body
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-3 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Accepting requests"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							checked: displayStatus === "open",
							onCheckedChange: toggleOpen,
							disabled: saving,
							"aria-label": "Toggle accepting new inspection requests"
						})]
					})]
				}), !gate.ok && displayStatus !== "open" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-3 text-sm text-muted-foreground",
					children: [
						"To open availability you need ",
						gate.missing.join(" and "),
						"."
					]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2 sm:gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryTile, {
						label: "Working days",
						value: String(configuredDays)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryTile, {
						label: "Time slots",
						value: String(totalSlots)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SummaryTile, {
						label: "Service areas",
						value: String(cfg.serviceAreas.length)
					})
				]
			}),
			isBlankSetup ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-dashed border-border bg-card/60 px-5 py-10 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl font-medium",
						children: "Your schedule starts here"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-2 max-w-md text-sm text-muted-foreground",
						children: "Choose when you're available for property inspections. You can configure different hours for different days and update your schedule whenever your plans change."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap justify-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => {
								document.getElementById("schedule-section")?.scrollIntoView({ behavior: "smooth" });
								openSlotEditor(selectedDay);
							},
							children: "Set up availability"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => document.getElementById("areas-section")?.scrollIntoView({ behavior: "smooth" }),
							children: "Configure service areas"
						})]
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "schedule-section",
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-medium sm:text-2xl",
						children: "Weekly schedule"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Set working hours per day. Available slots are when students may request inspections — not confirmed bookings."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-7 sm:overflow-visible",
						children: DAY_KEYS.map((k) => {
							const d = cfg.week[k];
							const hasHours = d.mode === "available" && d.slots.length > 0;
							const unavailable = d.mode === "unavailable";
							const selected = selectedDay === k;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedDay(k),
								className: cn("flex min-w-[3.25rem] flex-col items-center rounded-xl border px-2 py-2.5 text-center transition-colors sm:min-w-0", selected ? "border-primary bg-primary/10 text-foreground" : "border-border bg-card hover:bg-secondary/40"),
								"aria-pressed": selected,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium",
										children: DAY_SHORT[k]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("mt-1 size-1.5 rounded-full", hasHours ? "bg-primary" : unavailable ? "bg-muted-foreground/40" : "bg-transparent"),
										"aria-hidden": true
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 text-[10px] text-muted-foreground",
										children: hasHours ? `${d.slots.length} slot${d.slots.length === 1 ? "" : "s"}` : unavailable ? "Off" : "—"
									})
								]
							}, k);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border bg-card p-4 sm:p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-medium",
								children: DAY_LABELS[selectedDay]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [day.mode === "available" && day.slots.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setCopyOpen(true),
									children: "Copy hours…"
								}) : null, day.mode !== "unavailable" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => markUnavailable(selectedDay),
									children: "Mark unavailable"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => reenableDay(selectedDay),
									children: "Make available"
								})]
							})]
						}), day.mode === "unavailable" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-4 text-sm text-muted-foreground",
							children: [
								"This day is marked unavailable. Your previous hours",
								day.slots.length ? ` (${day.slots.map(formatSlot).join(", ")})` : "",
								" are kept if you turn it back on."
							]
						}) : day.mode === "unconfigured" || day.slots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 rounded-xl border border-dashed border-border px-4 py-6 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: "No hours added"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: "Add the time periods when you can take inspection appointments on this day."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "mt-3",
									size: "sm",
									onClick: () => openSlotEditor(selectedDay),
									children: "Add time slot"
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-4 space-y-2",
							children: [day.slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-medium tabular-nums",
									children: formatSlot(s)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => openSlotEditor(selectedDay, s),
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "ghost",
										onClick: () => removeSlot(selectedDay, s.id),
										children: "Remove"
									})]
								})]
							}, s.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								className: "mt-1",
								onClick: () => openSlotEditor(selectedDay),
								children: "Add time slot"
							}) })]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "areas-section",
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-medium sm:text-2xl",
						children: "Areas I serve"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Choose the locations where you're available to carry out property inspections."
					})] }),
					cfg.serviceAreas.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-dashed border-border bg-card/60 px-4 py-8 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: "No service areas added yet"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Add the areas where you're comfortable carrying out inspections so students can understand where you operate."
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex flex-wrap gap-2",
						children: cfg.serviceAreas.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: a
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rounded-full px-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground",
								"aria-label": `Remove ${a}`,
								onClick: () => removeArea(a),
								children: "×"
							})]
						}, a))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 sm:flex-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: areaInput,
							onChange: (e) => setAreaInput(e.target.value),
							placeholder: "e.g. Yaba, Akoka, Surulere",
							className: "min-h-11 flex-1",
							onKeyDown: (e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									addArea();
								}
							},
							"aria-label": "Service area name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							className: "min-h-11 sm:w-auto",
							onClick: addArea,
							children: "Add service area"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-secondary/30 p-4 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: "Inspection fee (profile)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-muted-foreground",
					children: [user.inspectionFee != null ? formatNaira(user.inspectionFee) + " is listed on older profiles as a single guidance fee." : "No single fixed fee is required — set an optional public range on your profile, then quote each job in chat.", " Final amounts are agreed in chat and confirmed on a payment request. After a completed report, Fanecto retains 20% and you receive 80% of the agreed total."]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: slotEditor.open,
				onOpenChange: (o) => setSlotEditor((s) => ({
					...s,
					open: o
				})),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90vh] max-w-md overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: [
							slotEditor.editing ? "Edit time slot" : "Add time slot",
							" · ",
							DAY_LABELS[slotEditor.day]
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Same-day hours only. End time must be later than start. Slots cannot overlap." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Start"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "time",
									value: start,
									onChange: (e) => setStart(e.target.value),
									className: "min-h-11"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block space-y-1 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "End"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "time",
									value: end,
									onChange: (e) => setEnd(e.target.value),
									className: "min-h-11"
								})]
							})]
						}),
						slotError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-red-700",
							role: "alert",
							children: slotError
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setSlotEditor((s) => ({
								...s,
								open: false
							})),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: saveSlot,
							disabled: saving,
							children: "Save changes"
						})] })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: copyOpen,
				onOpenChange: setCopyOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "bottom",
					className: "max-h-[85dvh] overflow-y-auto rounded-t-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, {
							className: "text-left",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, { children: ["Copy hours from ", DAY_LABELS[selectedDay]] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "Choose target days. Existing hours on those days will be replaced."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							children: DAY_KEYS.filter((k) => k !== selectedDay).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: copyTargets.includes(k),
									onChange: (e) => {
										setCopyTargets((prev) => e.target.checked ? [...prev, k] : prev.filter((x) => x !== k));
									}
								}), DAY_LABELS[k]]
							}) }, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-col gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "min-h-11",
								onClick: copyToDays,
								children: "Copy hours"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "min-h-11",
								variant: "outline",
								onClick: () => setCopyOpen(false),
								children: "Cancel"
							})]
						})
					]
				})
			})
		]
	});
}
function SummaryTile({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-border bg-card px-3 py-3 text-center sm:px-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-0.5 font-display text-2xl tabular-nums",
			children: value
		})]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["inspector"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvailabilityCenter, {})
});
//#endregion
export { SplitComponent as component };
