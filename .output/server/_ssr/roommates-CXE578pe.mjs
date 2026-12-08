import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, S as isRoommateListingAvailableForConnection, _ as hasActiveRoommateReservation, f as formatDate, m as formatNaira, o as ROOMMATE_CONNECTION_FEE } from "./store-BosW5SSx.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SheetHeader, i as SheetContent, o as SheetTitle, r as Sheet, s as SheetTrigger } from "./router-CbD0nihp.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as RoleGate } from "./role-gate-D1aWYIGZ.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/roommates-CXE578pe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK_IMG = "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80";
function View() {
	const user = useCurrentFanectoUser();
	const listings = useFanecto((s) => s.roommateListings);
	const connections = useFanecto((s) => s.roommateConnections);
	const users = useFanecto((s) => s.users);
	const accept = useFanecto((s) => s.acceptRoommateConnection);
	const decline = useFanecto((s) => s.declineRoommateConnection);
	const setStatus = useFanecto((s) => s.setRoommateListingStatus);
	const [tab, setTab] = (0, import_react.useState)("browse");
	const [q, setQ] = (0, import_react.useState)("");
	const [gender, setGender] = (0, import_react.useState)("all");
	const [housing, setHousing] = (0, import_react.useState)("");
	const [filterOpen, setFilterOpen] = (0, import_react.useState)(false);
	const active = (0, import_react.useMemo)(() => {
		return listings.filter((l) => {
			if (l.status !== "active") return false;
			const hay = `${l.title} ${l.preferredArea} ${l.location} ${l.housingType} ${l.displayName}`.toLowerCase();
			if (q.trim() && !hay.includes(q.toLowerCase())) return false;
			if (gender !== "all" && l.gender !== gender) return false;
			if (housing && !(l.housingType ?? "").toLowerCase().includes(housing.toLowerCase())) return false;
			return true;
		});
	}, [
		listings,
		q,
		gender,
		housing
	]);
	const mine = listings.filter((l) => l.creatorId === user?.id);
	const incoming = connections.filter((c) => c.creatorId === user?.id && c.status === "pending");
	const filterControls = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-2 text-xs font-medium text-muted-foreground",
			children: "Gender of poster"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap gap-2",
			children: [
				"all",
				"male",
				"female"
			].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setGender(g),
				className: cn("min-h-10 rounded-full px-3 text-sm capitalize", gender === g ? "bg-primary text-primary-foreground" : "bg-secondary"),
				children: g === "all" ? "Any" : g
			}, g))
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-2 text-xs font-medium text-muted-foreground",
			children: "Housing type"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			placeholder: "e.g. Mini-flat",
			value: housing,
			onChange: (e) => setHousing(e.target.value)
		})] })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Roommates",
				title: "Roommates",
				description: "Find a suitable roommate and explore housing opportunities shared by other students and seekers.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/roommates/new",
						children: "Post free"
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					["browse", "Browse"],
					["mine", "My posts"],
					["requests", `Requests${incoming.length ? ` (${incoming.length})` : ""}`]
				].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setTab(id),
					className: cn("min-h-10 rounded-full px-4 text-sm font-medium", tab === id ? "bg-primary text-primary-foreground" : "bg-secondary"),
					children: label
				}, id))
			}),
			tab === "browse" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						placeholder: "Search location, title…",
						value: q,
						onChange: (e) => setQ(e.target.value),
						className: "max-w-md flex-1"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden md:block min-w-[220px]",
						children: filterControls
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
						open: filterOpen,
						onOpenChange: setFilterOpen,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								className: "md:hidden",
								children: "Filters"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
							side: "bottom",
							className: "max-h-[85vh] overflow-y-auto",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Filters" }) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4",
									children: filterControls
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									className: "mt-4 w-full",
									onClick: () => setFilterOpen(false),
									children: "Apply"
								})
							]
						})]
					})
				]
			}), active.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No roommate posts match",
				body: "Try another search or post your own listing — it's free.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/roommates/new",
						children: "Create a post"
					})
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
				children: active.map((l) => {
					const cover = l.images?.[0] ?? FALLBACK_IMG;
					const available = isRoommateListingAvailableForConnection(l, connections);
					const pending = hasActiveRoommateReservation(l.id, connections);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/roommates/$id",
						params: { id: l.id },
						className: "group flex h-full flex-col overflow-hidden rounded-2xl bg-card shadow-[var(--shadow-border)] transition-shadow hover:shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative aspect-[16/10] overflow-hidden bg-secondary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: cover,
								alt: "",
								className: "size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium backdrop-blur",
								children: l.housingType ?? "Housing"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-1 flex-col gap-2 p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: l.location
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "line-clamp-2 font-medium leading-snug",
									children: l.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm tabular-nums text-muted-foreground",
									children: [
										formatNaira(l.budget),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-muted-foreground/80",
											children: " / year"
										}),
										" · ",
										l.roommatesWanted,
										" space",
										l.roommatesWanted > 1 ? "s" : ""
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: ["Move-in ", formatDate(l.moveIn)]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground",
									children: available ? "Available" : pending ? "Request pending" : "Unavailable"
								}),
								l.amenities?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-1.5 pt-1",
									children: [l.amenities.slice(0, 3).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium",
										children: a
									}, a)), l.amenities.length > 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[11px] text-muted-foreground",
										children: [
											"+",
											l.amenities.length - 3,
											" more"
										]
									}) : null]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-auto flex items-center gap-2 border-t pt-3",
									children: [
										l.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: l.avatarUrl,
											alt: "",
											className: "size-8 rounded-full object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex size-8 items-center justify-center rounded-full bg-secondary text-xs font-medium",
											children: l.displayName.slice(0, 1)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "truncate text-sm font-medium",
												children: l.displayName.split(" ")[0]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "truncate text-xs text-muted-foreground",
												children: [
													l.gender,
													l.occupation,
													l.level
												].filter(Boolean).join(" · ")
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "shrink-0 text-sm font-medium text-primary",
											children: "View"
										})
									]
								})
							]
						})]
					}) }, l.id);
				})
			})] }) : null,
			tab === "mine" ? mine.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "You haven't posted yet",
				body: `Posting is free. Others pay ${formatNaira(ROOMMATE_CONNECTION_FEE)} to request a connection.`,
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/roommates/new",
						children: "Create a post"
					})
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-4 sm:grid-cols-2",
				children: mine.map((l) => {
					const reqCount = connections.filter((c) => c.listingId === l.id && c.status === "pending").length;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "overflow-hidden p-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: l.images?.[0] ?? FALLBACK_IMG,
								alt: "",
								className: "size-20 shrink-0 rounded-xl object-cover"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate font-medium",
										children: l.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											l.location,
											" · ",
											formatNaira(l.budget)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs capitalize text-muted-foreground",
										children: [l.status, reqCount ? ` · ${reqCount} pending request${reqCount > 1 ? "s" : ""}` : ""]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 border-t px-3 py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "sm",
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/roommates/$id",
										params: { id: l.id },
										children: "View"
									})
								}),
								l.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setStatus(l.id, "paused"),
									children: "Pause"
								}) : null,
								l.status === "paused" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => setStatus(l.id, "active"),
									children: "Resume"
								}) : null,
								l.status !== "closed" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									onClick: () => setStatus(l.id, "closed"),
									children: "Close"
								}) : null
							]
						})]
					}, l.id);
				})
			}) : null,
			tab === "requests" ? incoming.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No pending requests",
				body: "When someone pays the connection fee on your post, their request appears here. Chat stays locked until you accept."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3 max-w-2xl",
				children: incoming.map((c) => {
					const listing = listings.find((l) => l.id === c.listingId);
					const seeker = users.find((u) => u.id === c.seekerId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
						className: "flex flex-col gap-3 p-4 sm:flex-row sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 flex-1 items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-medium",
								children: (seeker?.displayName ?? "?").slice(0, 1)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold uppercase tracking-[0.1em] text-primary",
										children: "₦3,000 paid · Decision pending"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium",
										children: seeker?.displayName ?? "Student"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-sm text-muted-foreground",
										children: [
											listing?.title,
											" · ",
											formatNaira(c.fee)
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: "Payment succeeded. You can accept or decline this request."
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex shrink-0 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: async () => {
									const r = await accept(c.id);
									if (!r.ok) toast.error(r.error ?? "Could not accept");
									else toast.success("Accepted — chat unlocked");
								},
								children: "Accept"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: async () => {
									const r = await decline(c.id);
									if (!r.ok) toast.error(r.error ?? "Could not decline");
									else toast.success("Declined");
								},
								children: "Decline"
							})]
						})]
					}, c.id);
				})
			}) : null
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
	allow: ["student", "seeker"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(View, {})
});
//#endregion
export { SplitComponent as component };
