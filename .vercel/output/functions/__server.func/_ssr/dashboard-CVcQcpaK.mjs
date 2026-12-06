import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, m as formatNaira, p as formatDateTime } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as Stars } from "./stars-CgoZnYLB.mjs";
import { n as InspectionPill } from "./status-pill-VplHerQ-.mjs";
import { t as RoleGate } from "./role-gate-BS5SlGYA.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as Section } from "./kit-DODN4fT_.mjs";
import { t as PropertyCard } from "./property-card-DA1fddbN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-CVcQcpaK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DashboardRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentDashboard, {})
	});
}
function StudentDashboard() {
	const user = useCurrentFanectoUser();
	const properties = useFanecto((s) => s.properties.filter((p) => p.status === "published"));
	const saved = useFanecto((s) => s.properties.filter((p) => s.savedIds.includes(p.id)));
	const inspections = useFanecto((s) => s.inspections.filter((i) => i.seekerId === user?.id));
	const notifications = useFanecto((s) => s.notifications.filter((n) => n.recipientId === user?.id).slice(0, 5));
	const prompts = useFanecto((s) => s.reviewPrompts.filter((p) => p.reviewerId === user?.id && !s.dismissedPrompts.includes(p.id)));
	const paymentRequests = useFanecto((s) => s.paymentRequests.filter((r) => r.toUserId === user?.id && r.status === "awaiting_payment"));
	const inspectionQuoteRequests = useFanecto((s) => s.inspectionQuotes.filter((q) => q.studentId === user?.id && (q.status === "awaiting_student" || q.status === "accepted")));
	const conversations = useFanecto((s) => s.conversations.filter((c) => user && c.participantIds.includes(user.id)));
	const users = useFanecto((s) => s.users);
	const allProperties = useFanecto((s) => s.properties);
	const upcoming = inspections.find((i) => i.status === "scheduled" || i.status === "paid");
	const inspector = useFanecto((s) => s.users.find((u) => u.id === upcoming?.inspectorId));
	const roommates = useFanecto((s) => user?.role === "student" ? s.roommateListings.filter((l) => l.creatorId === user.id || s.roommateConnections.some((c) => c.seekerId === user.id && c.listingId === l.id)) : []);
	const inquiries = (0, import_react.useMemo)(() => {
		return conversations.filter((c) => c.context === "rental" && c.propertyId).slice(0, 4).map((c) => {
			return {
				conv: c,
				other: users.find((u) => c.participantIds.includes(u.id) && u.id !== user?.id),
				prop: allProperties.find((p) => p.id === c.propertyId)
			};
		});
	}, [
		conversations,
		users,
		allProperties,
		user?.id
	]);
	const recommended = (0, import_react.useMemo)(() => {
		const savedSet = new Set(saved.map((p) => p.id));
		return properties.filter((p) => !savedSet.has(p.id)).slice(0, 3);
	}, [properties, saved]);
	if (!user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: user.role === "student" ? "Student workspace" : "Seeker workspace",
				title: `Hello, ${user.firstName}.`,
				description: "Find a home, request inspections, and manage payments from here — not the public marketing site.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties",
							children: "Find a home"
						})
					}), user.role === "student" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/roommates",
							children: "Roommates"
						})
					}) : null]
				})
			}),
			prompts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewCard, {
				promptId: p.id,
				title: p.title
			}, p.id)),
			inspectionQuoteRequests.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-medium",
					children: "Inspection payment requests"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "p-4 sm:p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							"You have ",
							inspectionQuoteRequests.length,
							" open inspection payment request",
							inspectionQuoteRequests.length === 1 ? "" : "s",
							" from an inspector."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/payments",
							children: "Review on Payments"
						})
					})]
				})]
			}) : null,
			paymentRequests.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-medium",
					children: "Payment requests"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: paymentRequests.map((r) => {
						const prop = allProperties.find((p) => p.id === r.propertyId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							className: "p-4 sm:p-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold uppercase tracking-[0.12em] text-primary",
											children: "Awaiting payment"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 font-medium",
											children: prop?.title ?? "Property"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-sm text-muted-foreground",
											children: [
												prop?.area,
												" · due ",
												r.dueDate
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-2 text-sm tabular-nums",
											children: [
												"Rent ",
												formatNaira(r.annualRent),
												" + Fanecto 5% ",
												formatNaira(r.fanectoFee)
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "font-semibold tabular-nums",
											children: ["Total ", formatNaira(r.totalPayable)]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "sm",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/payments",
											children: "Review & pay"
										})
									}), prop ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "sm",
										variant: "outline",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
											to: "/properties/$id",
											params: { id: prop.id },
											children: "View property"
										})
									}) : null]
								})]
							})
						}, r.id);
					})
				})]
			}) : null,
			upcoming ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
						children: "Upcoming inspection"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: inspector?.displayName ?? "Inspector"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								upcoming.scheduledAt ? formatDateTime(upcoming.scheduledAt) : "Awaiting a time",
								" ·",
								" ",
								formatNaira(upcoming.fee)
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionPill, { status: upcoming.status })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inspections",
							children: "View inspections"
						})
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Active inquiries",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/messages",
					className: "text-sm font-medium text-primary",
					children: "All messages"
				}),
				children: inquiries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-card px-4 py-5 text-sm shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "When you message a landlord or agent about a home, the conversation stays linked to that property here."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-3",
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties",
							children: "Find a home to inquire about"
						})
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: inquiries.map(({ conv, other, prop }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/messages",
						search: { c: conv.id },
						className: "flex items-center gap-3 rounded-xl bg-card px-3 py-3 shadow-[var(--shadow-border)] transition-colors hover:bg-secondary/40",
						children: [
							prop?.images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: prop.images[0],
								alt: "",
								className: "size-12 shrink-0 rounded-lg object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "size-12 shrink-0 rounded-lg bg-secondary" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium",
									children: prop?.title ?? conv.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "truncate text-xs text-muted-foreground",
									children: [
										other?.displayName ?? "Provider",
										" · ",
										prop?.area ?? "Property inquiry"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 text-xs font-medium text-primary",
								children: "Open"
							})
						]
					}) }, conv.id))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Saved homes",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/saved",
					className: "text-sm font-medium text-primary",
					children: "All saved"
				}),
				children: saved.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: saved.slice(0, 3).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }, p.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-card px-4 py-5 text-sm shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "No saved homes yet. Save listings you want to return to without searching again."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-3",
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties",
							children: "Browse homes"
						})
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Recommended for you",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/properties",
					className: "text-sm font-medium text-primary",
					children: "Browse all"
				}),
				children: recommended.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: recommended.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }, p.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No published homes to recommend right now."
				})
			}),
			user.role === "student" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Roommates",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/roommates",
					className: "text-sm font-medium text-primary",
					children: "Marketplace"
				}),
				children: roommates.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: roommates.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/roommates/$id",
						params: { id: r.id },
						className: "flex items-center justify-between rounded-xl bg-card px-4 py-3 text-sm shadow-[var(--shadow-border)] transition-colors hover:text-primary",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							r.displayName,
							" · ",
							r.preferredArea
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "View"
						})]
					}) }, r.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-card px-4 py-5 text-sm shadow-[var(--shadow-border)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Post for free or connect with someone for ₦3,000. Chat opens after payment. No roommate reviews."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-3",
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/roommates",
							children: "Browse roommate listings"
						})
					})]
				})
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Recent alerts",
				action: notifications.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-muted-foreground",
					children: [notifications.length, " shown"]
				}) : null,
				children: notifications.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No alerts yet. Messages, inspections and payments will show here."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2",
					children: notifications.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: n.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: n.href,
						className: "block rounded-xl bg-card px-4 py-3 text-sm shadow-[var(--shadow-border)] transition-colors hover:bg-secondary/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: n.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: n.body
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-card px-4 py-3 text-sm shadow-[var(--shadow-border)]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: n.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: n.body
						})]
					}) }, n.id))
				})
			})
		]
	});
}
function ReviewCard({ promptId, title }) {
	const submitReview = useFanecto((s) => s.submitReview);
	const dismissPrompt = useFanecto((s) => s.dismissPrompt);
	const [rating, setRating] = (0, import_react.useState)(5);
	const [text, setText] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-medium",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "One review per completed interaction. Not shown on roommate listings."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					1,
					2,
					3,
					4,
					5
				].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setRating(n),
					className: "min-h-10 min-w-10 rounded-lg px-1 text-sm",
					"aria-label": `${n} stars`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { value: n <= rating ? n : 0 })
				}, n))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				className: "mt-3",
				value: text,
				onChange: (e) => setText(e.target.value),
				placeholder: "What should the next person know?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: async () => {
						const res = await submitReview(promptId, rating, text || "Completed without written notes.");
						if (!res.ok) toast.error(res.error ?? "Could not submit the review.");
						else toast.success("Review submitted.");
					},
					children: "Submit review"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => dismissPrompt(promptId),
					children: "Later"
				})]
			})
		]
	});
}
//#endregion
export { DashboardRoute as component };
