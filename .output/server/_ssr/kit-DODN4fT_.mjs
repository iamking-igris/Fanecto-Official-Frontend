import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/kit-DODN4fT_.js
var import_jsx_runtime = require_jsx_runtime();
function StatCard({ label, value, href, invert, hint }) {
	const inner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: cn("h-full p-4 transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]", invert && "border-0 bg-ops-foreground/5 text-ops-foreground shadow-none hover:bg-ops-foreground/[0.08] hover:shadow-none"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: cn("text-xs", invert ? "text-ops-foreground/50" : "text-muted-foreground"),
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-display text-2xl tabular-nums tracking-tight sm:text-3xl",
				children: value
			}),
			hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: cn("mt-1 text-xs", invert ? "text-ops-foreground/50" : "text-muted-foreground"),
				children: hint
			}) : null
		]
	});
	if (!href) return inner;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: href,
		className: "block min-w-0",
		children: inner
	});
}
function Section({ title, action, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-3 flex items-end justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-xl font-medium tracking-tight sm:text-2xl",
			children: title
		}), action]
	}), children] });
}
function SoftList({ children, invert }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: cn("divide-y overflow-hidden rounded-2xl", invert ? "divide-ops-foreground/10 bg-ops-foreground/5" : "divide-border bg-card shadow-[var(--shadow-border)]"),
		children
	});
}
function SoftItem({ children, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
		className: cn("flex flex-wrap items-center justify-between gap-3 px-4 py-3.5", className),
		children
	});
}
var DAYS = [
	"Mon",
	"Tue",
	"Wed",
	"Thu",
	"Fri",
	"Sat",
	"Sun"
];
function WeekToggle({ value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-2",
		children: DAYS.map((day) => {
			const on = value[day];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => onChange({
					...value,
					[day]: !on
				}),
				className: cn("min-h-11 min-w-11 rounded-full px-3 text-xs font-medium transition-colors duration-150", on ? "bg-charcoal text-card" : "bg-secondary text-muted-foreground hover:text-foreground"),
				children: day
			}, day);
		})
	});
}
//#endregion
export { WeekToggle as a, StatCard as i, SoftItem as n, SoftList as r, Section as t };
