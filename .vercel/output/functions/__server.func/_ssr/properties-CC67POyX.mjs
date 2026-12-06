import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, r as PROPERTY_TYPES } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { l as SlidersHorizontal } from "../_libs/lucide-react.mjs";
import { a as SheetHeader, h as Route$23, i as SheetContent, o as SheetTitle, r as Sheet, s as SheetTrigger } from "./router-Cm_ruYGr.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as SmartShell } from "./smart-shell-CiYZ4TBe.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-tmMPJhlR.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
import { t as PropertyCard } from "./property-card-DA1fddbN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties-CC67POyX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PropertiesPage() {
	const { q: qParam } = Route$23.useSearch();
	const all = useFanecto((s) => s.properties);
	const [q, setQ] = (0, import_react.useState)(qParam ?? "");
	const [type, setType] = (0, import_react.useState)("all");
	const [city, setCity] = (0, import_react.useState)("all");
	const [inspected, setInspected] = (0, import_react.useState)("all");
	const [sort, setSort] = (0, import_react.useState)("newest");
	const [availability, setAvailability] = (0, import_react.useState)("published");
	const cities = (0, import_react.useMemo)(() => Array.from(new Set(all.map((p) => p.city))), [all]);
	const filtered = (0, import_react.useMemo)(() => {
		let rows = all.filter((p) => {
			if (availability === "published" && p.status !== "published") return false;
			if (q) {
				if (!`${p.title} ${p.area} ${p.city} ${p.description}`.toLowerCase().includes(q.toLowerCase())) return false;
			}
			if (type !== "all" && p.type !== type) return false;
			if (city !== "all" && p.city !== city) return false;
			if (inspected === "yes" && !p.inspected) return false;
			if (inspected === "no" && p.inspected) return false;
			return true;
		});
		if (sort === "price-asc") rows = [...rows].sort((a, b) => a.annualRent - b.annualRent);
		if (sort === "price-desc") rows = [...rows].sort((a, b) => b.annualRent - a.annualRent);
		if (sort === "newest") rows = [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
		return rows;
	}, [
		all,
		q,
		type,
		city,
		inspected,
		sort,
		availability
	]);
	const filters = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					className: "sr-only",
					children: "Search"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: q,
					onChange: (e) => setQ(e.target.value),
					placeholder: "Area, campus, keywords"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: type,
				onValueChange: setType,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Type" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: "all",
					children: "All types"
				}), PROPERTY_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: t.value,
					children: t.label
				}, t.value))] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: city,
				onValueChange: setCity,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "City" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: "all",
					children: "All cities"
				}), cities.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
					value: c,
					children: c
				}, c))] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: sort,
				onValueChange: setSort,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: "Sort" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "newest",
						children: "Newest"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "price-asc",
						children: "Rent: low to high"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "price-desc",
						children: "Rent: high to low"
					})
				] })]
			})
		]
	});
	const user = useCurrentFanectoUser();
	const inWorkspace = user && (user.role === "student" || user.role === "seeker");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartShell, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: inWorkspace ? "space-y-6" : "mx-auto max-w-6xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
					kicker: inWorkspace ? "Your workspace" : "Marketplace",
					title: "Find a home",
					description: inWorkspace ? "Search available homes, filter by area and budget, then request an inspection before you commit." : "Students and seekers see homes first. Trust information sits on the listing, not in a directory of people."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 hidden lg:block",
					children: filters
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								className: "lg:hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "size-4" }), " Filters"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
							side: "bottom",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Filters" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 space-y-3",
								children: [filters, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: inspected,
									onValueChange: setInspected,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "all",
											children: "Inspection: any"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "yes",
											children: "Inspected by Fanecto"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "no",
											children: "Not yet inspected"
										})
									] })]
								})]
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: inspected,
							onValueChange: setInspected,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "hidden w-52 lg:flex",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "all",
									children: "Inspection: any"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "yes",
									children: "Inspected by Fanecto"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "no",
									children: "Not yet inspected"
								})
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: availability,
							onValueChange: setAvailability,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "w-44",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "published",
								children: "Available"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "all",
								children: "Include closed"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "ml-auto text-sm text-muted-foreground",
							children: [filtered.length, " homes"]
						})
					]
				}),
				filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					className: "mt-8",
					title: all.length === 0 ? "No listings yet." : "Nothing matching your search yet.",
					body: all.length === 0 ? "Homes appear here as soon as the backend supplies real listings. Nothing is seeded in the meantime." : "Change the area, clear filters, or browse all available homes.",
					action: all.length === 0 ? void 0 : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => {
							setQ("");
							setType("all");
							setCity("all");
							setInspected("all");
						},
						children: "Clear filters"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3",
					children: filtered.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }, p.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-10 text-center text-sm text-muted-foreground",
					children: [
						"Looking for people, not a home?",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/roommates",
							className: "text-primary",
							children: "Roommate listings"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { PropertiesPage as component };
