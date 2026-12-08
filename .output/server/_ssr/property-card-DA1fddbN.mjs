import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as propertyTypeLabel, F as useFanecto, l as bedsLabel, m as formatNaira } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { M as Heart, w as MapPin } from "../_libs/lucide-react.mjs";
import { r as InspectedBadge, t as FanectoVerifiedBadge } from "./badges-BR2sVah-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/property-card-DA1fddbN.js
var import_jsx_runtime = require_jsx_runtime();
function PropertyCard({ property, featured }) {
	const saved = useFanecto((s) => s.savedIds.includes(property.id));
	const toggleSave = useFanecto((s) => s.toggleSave);
	const provider = useFanecto((s) => s.users.find((u) => u.id === (property.agentId ?? property.landlordId)));
	const unavailable = property.status !== "published";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: cn("group relative flex flex-col", featured && "md:col-span-2"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/properties/$id",
				params: { id: property.id },
				className: "relative block overflow-hidden rounded-2xl bg-secondary",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: property.images[0],
						alt: property.title,
						className: cn("media h-52 w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] sm:h-64", featured && "md:h-80", unavailable && "opacity-70")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-charcoal/55 to-transparent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute left-3 top-3 flex flex-wrap gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectedBadge, { inspected: property.inspected }), unavailable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-card/90 px-2.5 py-0.5 text-[11px] font-medium",
							children: property.status === "rented" ? "Rented" : "Unavailable"
						}) : null]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "icon",
				variant: "ghost",
				"aria-label": saved ? "Unsave home" : "Save home",
				className: "absolute right-3 top-3 size-10 rounded-full bg-card/90 shadow-[var(--shadow-border)] transition-transform duration-150 hover:bg-card",
				onClick: (e) => {
					e.preventDefault();
					toggleSave(property.id);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("size-4 transition-[transform,fill,color] duration-200", saved && "fill-primary text-primary scale-110") })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-1 flex-col gap-2 px-0.5 pt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-lg font-semibold tabular-nums tracking-tight",
						children: [formatNaira(property.annualRent), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-1 text-xs font-normal text-muted-foreground",
							children: "/ year"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/properties/$id",
						params: { id: property.id },
						className: "font-display text-xl font-medium leading-snug tracking-tight transition-colors duration-150 hover:text-primary",
						children: property.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-1.5 text-sm text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate",
							children: [
								property.area,
								", ",
								property.city
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							propertyTypeLabel(property.type),
							" · ",
							bedsLabel(property.bedrooms),
							" · ",
							property.bathrooms,
							" bath",
							property.totalUnits && property.totalUnits > 1 ? ` · ${property.availableUnits ?? 0} of ${property.totalUnits} available` : null
						]
					}),
					provider ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-auto flex items-center justify-between gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate text-xs text-muted-foreground",
							children: provider.displayName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, {
							user: provider,
							compact: true
						})]
					}) : null
				]
			})
		]
	});
}
//#endregion
export { PropertyCard as t };
