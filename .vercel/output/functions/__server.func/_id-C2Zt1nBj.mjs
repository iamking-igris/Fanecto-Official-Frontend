import { b as Link, x as useNavigate } from "./_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, a as ROLE_LABEL, f as formatDate } from "./_ssr/store-CG2WkcED.mjs";
import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./_ssr/button-Ca5uUffC.mjs";
import { g as Route$24 } from "./_ssr/router-CCUoQubx.mjs";
import { t as Card } from "./_ssr/card-DA_X49PA.mjs";
import { t as SmartShell } from "./_ssr/smart-shell-DZf_wtRe.mjs";
import { t as Stars } from "./_ssr/stars-CgoZnYLB.mjs";
import { n as IdentityVerifiedBadge, t as FanectoVerifiedBadge } from "./_ssr/badges-BR2sVah-.mjs";
import { t as selectInspectorStats } from "./_ssr/inspector-stats-CIDB0E6Q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-C2Zt1nBj.js
var import_jsx_runtime = require_jsx_runtime();
function PersonProfile() {
	const { id } = Route$24.useParams();
	const { from } = Route$24.useSearch();
	const navigate = useNavigate();
	const person = useFanecto((s) => s.users.find((u) => u.id === id));
	const reviews = useFanecto((s) => s.reviews.filter((r) => r.targetUserId === id && r.status === "visible"));
	const users = useFanecto((s) => s.users);
	const inspections = useFanecto((s) => s.inspections);
	const payments = useFanecto((s) => s.payments);
	const properties = useFanecto((s) => s.properties);
	const viewer = useCurrentFanectoUser();
	if (!person) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartShell, {
		allow: [
			"student",
			"seeker",
			"landlord",
			"agent",
			"inspector",
			"admin"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: "Profile not found"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				variant: "outline",
				onClick: () => navigate({ to: from || "/messages" }),
				children: "Back"
			})]
		})
	});
	const inspStats = person.role === "inspector" ? selectInspectorStats(person, inspections, reviews) : null;
	const avg = inspStats?.averageRating ?? (reviews.length > 0 ? Math.round(reviews.reduce((s, r) => s + r.rating, 0) / reviews.length * 10) / 10 : person.rating);
	const reviewCount = inspStats?.reviewCount ?? (reviews.length || person.reviewCount || 0);
	const dist = [
		5,
		4,
		3,
		2,
		1
	].map((star) => ({
		star,
		count: reviews.filter((r) => r.rating === star).length
	}));
	const completedInspections = person.role === "inspector" ? inspections.filter((i) => i.inspectorId === person.id && [
		"report_ready",
		"completed",
		"settlement_pending",
		"settled"
	].includes(i.status)) : [];
	const completedCountDisplay = inspStats?.completedCount ?? completedInspections.length;
	const completedRentalsAsProvider = person.role === "landlord" || person.role === "agent" ? payments.filter((p) => {
		if (p.kind !== "rental" || p.status !== "captured") return false;
		const row = p;
		return row.landlordId === person.id || row.agentId === person.id;
	}) : [];
	const showJobs = person.role === "inspector" || person.role === "landlord" || person.role === "agent";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartShell, {
		allow: [
			"student",
			"seeker",
			"landlord",
			"agent",
			"inspector",
			"admin"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl space-y-6 pb-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-sm text-muted-foreground hover:text-foreground",
					onClick: () => {
						if (from) navigate({ to: from });
						else window.history.length > 1 ? window.history.back() : navigate({ to: "/messages" });
					},
					children: "← Back"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: person.avatar,
						alt: "",
						className: "size-20 shrink-0 rounded-full object-cover ring-1 ring-border"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-display text-2xl font-medium tracking-tight sm:text-3xl",
								children: person.displayName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [ROLE_LABEL[person.role], person.joinedAt ? ` · Member since ${formatDate(person.joinedAt)}` : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [person.verificationStatus === "verified" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdentityVerifiedBadge, { compact: true }) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, { user: person })]
							}),
							person.serviceAreas?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: ["Service areas: ", person.serviceAreas.join(", ")]
							}) : person.city ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									person.area,
									", ",
									person.city
								]
							}) : null,
							person.bio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm leading-relaxed text-muted-foreground",
								children: person.bio
							}) : null
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "space-y-3 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Ratings"
					}), reviewCount > 0 && avg != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
							value: avg,
							count: reviewCount
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted-foreground",
							children: [
								avg,
								" · ",
								reviewCount,
								" review",
								reviewCount === 1 ? "" : "s"
							]
						})]
					}), reviews.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-1",
						children: dist.map(({ star, count }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-xs text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-4",
									children: star
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-1.5 flex-1 overflow-hidden rounded-full bg-secondary",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-full rounded-full bg-primary/70",
										style: { width: `${reviews.length ? count / reviews.length * 100 : 0}%` }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-4 text-right",
									children: count
								})
							]
						}, star))
					}) : null] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No reviews yet"
					})]
				}),
				reviews.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Reviews"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: reviews.map((r) => {
							const reviewer = users.find((u) => u.id === r.reviewerId);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-xl border border-border bg-card p-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { value: r.rating }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[11px] text-muted-foreground",
											children: formatDate(r.createdAt)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-muted-foreground capitalize",
										children: [r.interactionType, reviewer ? ` · ${reviewer.displayName.split(" ")[0]}` : ""]
									}),
									r.text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm leading-relaxed text-muted-foreground",
										children: r.text
									}) : null
								]
							}, r.id);
						})
					})]
				}) : null,
				showJobs ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold",
							children: "Past jobs"
						}),
						person.role === "inspector" ? completedInspections.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No completed jobs yet"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2",
							children: completedInspections.map((i) => {
								const prop = properties.find((p) => p.id === i.propertyId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-xl border border-border bg-card px-3 py-2.5 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium",
										children: ["Inspection", prop ? ` · ${prop.area}` : ""]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											"Completed",
											i.completedAt || i.submittedAt ? ` · ${formatDate(i.completedAt ?? i.submittedAt)}` : "",
											i.report ? " · Report submitted" : ""
										]
									})]
								}, i.id);
							})
						}) : completedRentalsAsProvider.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "No completed jobs yet"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-2",
							children: completedRentalsAsProvider.slice(0, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-xl border border-border bg-card px-3 py-2.5 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: "Completed rental transaction"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [formatDate(p.createdAt), " · On Fanecto"]
								})]
							}, p.id))
						}),
						person.role === "inspector" && (completedCountDisplay > 0 || person.completedInspections) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								"Platform total: ",
								person.completedInspections,
								" completed inspections"
							]
						}) : null
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] leading-relaxed text-muted-foreground",
					children: "Identity verification and Fanecto Verified are separate. Ratings reflect completed Fanecto interactions only. They do not prove legal ownership of a property or guarantee a person's character."
				}),
				viewer?.id === person.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/profile",
						children: "Edit your profile"
					})
				}) : null
			]
		})
	});
}
//#endregion
export { PersonProfile as component };
