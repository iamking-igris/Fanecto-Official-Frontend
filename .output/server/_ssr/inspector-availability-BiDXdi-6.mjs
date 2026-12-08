//#region node_modules/.nitro/vite/services/ssr/assets/inspector-availability-BiDXdi-6.js
var DAY_KEYS = [
	"mon",
	"tue",
	"wed",
	"thu",
	"fri",
	"sat",
	"sun"
];
var DAY_LABELS = {
	mon: "Monday",
	tue: "Tuesday",
	wed: "Wednesday",
	thu: "Thursday",
	fri: "Friday",
	sat: "Saturday",
	sun: "Sunday"
};
var DAY_SHORT = {
	mon: "Mon",
	tue: "Tue",
	wed: "Wed",
	thu: "Thu",
	fri: "Fri",
	sat: "Sat",
	sun: "Sun"
};
function emptyDay() {
	return {
		mode: "unconfigured",
		slots: []
	};
}
function emptyWeek() {
	return {
		mon: emptyDay(),
		tue: emptyDay(),
		wed: emptyDay(),
		thu: emptyDay(),
		fri: emptyDay(),
		sat: emptyDay(),
		sun: emptyDay()
	};
}
function emptyAvailabilityConfig(serviceAreas = []) {
	return {
		status: "not_configured",
		week: emptyWeek(),
		serviceAreas: [...serviceAreas]
	};
}
/** Resolve config: structured availability, or migrate legacy serviceAreas only. */
function resolveAvailability(user) {
	if (!user) return emptyAvailabilityConfig();
	if (user.availability) {
		const week = {
			...emptyWeek(),
			...user.availability.week
		};
		for (const k of DAY_KEYS) {
			if (!week[k]) week[k] = emptyDay();
			if (!week[k].slots) week[k] = {
				...week[k],
				slots: []
			};
		}
		return {
			status: user.availability.status ?? "not_configured",
			week,
			serviceAreas: user.availability.serviceAreas?.length ? [...user.availability.serviceAreas] : [...user.serviceAreas ?? []],
			updatedAt: user.availability.updatedAt
		};
	}
	return emptyAvailabilityConfig(user.serviceAreas ?? []);
}
function toMinutes(hhmm) {
	const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
	if (!m) return null;
	return Number(m[1]) * 60 + Number(m[2]);
}
function formatSlot(s) {
	return `${s.start} – ${s.end}`;
}
function slotsOverlap(a, b) {
	const as = toMinutes(a.start);
	const ae = toMinutes(a.end);
	const bs = toMinutes(b.start);
	const be = toMinutes(b.end);
	if (as == null || ae == null || bs == null || be == null) return false;
	return as < be && bs < ae;
}
function validateSlot(start, end, existing, editingId) {
	if (!start.trim() || !end.trim()) return {
		ok: false,
		error: "Enter both start and end times."
	};
	const s = toMinutes(start);
	const e = toMinutes(end);
	if (s == null || e == null) return {
		ok: false,
		error: "Use a valid time (24-hour HH:mm)."
	};
	if (e <= s) return {
		ok: false,
		error: "End time must be later than start time on the same day."
	};
	const candidate = {
		id: editingId ?? "new",
		start,
		end
	};
	for (const slot of existing) {
		if (editingId && slot.id === editingId) continue;
		if (slot.start === start && slot.end === end) return {
			ok: false,
			error: "This time slot already exists."
		};
		if (slotsOverlap(candidate, slot)) return {
			ok: false,
			error: "This time overlaps another slot on the same day."
		};
	}
	return { ok: true };
}
function countConfiguredDays(week) {
	return DAY_KEYS.filter((k) => week[k]?.mode === "available" && (week[k].slots?.length ?? 0) > 0).length;
}
function countSlots(week) {
	return DAY_KEYS.reduce((n, k) => n + (week[k]?.slots?.length ?? 0), 0);
}
function hasUsableSchedule(week) {
	return countConfiguredDays(week) > 0;
}
function canOpenAvailability(cfg) {
	const missing = [];
	if (!hasUsableSchedule(cfg.week)) missing.push("at least one working day with hours");
	if (!cfg.serviceAreas.length) missing.push("at least one service area");
	return {
		ok: missing.length === 0,
		missing
	};
}
function normalizeAreaName(name) {
	return name.trim().replace(/\s+/g, " ");
}
function isDuplicateArea(name, areas) {
	const n = normalizeAreaName(name).toLowerCase();
	return areas.some((a) => a.toLowerCase() === n);
}
//#endregion
export { countConfiguredDays as a, hasUsableSchedule as c, resolveAvailability as d, validateSlot as f, canOpenAvailability as i, isDuplicateArea as l, DAY_LABELS as n, countSlots as o, DAY_SHORT as r, formatSlot as s, DAY_KEYS as t, normalizeAreaName as u };
