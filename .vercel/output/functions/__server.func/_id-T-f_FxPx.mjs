import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "./_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, S as isRoommateListingAvailableForConnection, _ as hasActiveRoommateReservation, f as formatDate, h as getActiveRoommateConnection, m as formatNaira, o as ROOMMATE_CONNECTION_FEE, u as canAccessRoommateChat } from "./_ssr/store-BosW5SSx.mjs";
import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./_ssr/button-Ca5uUffC.mjs";
import { p as Route$20 } from "./_ssr/router-Cm_ruYGr.mjs";
import { t as Card } from "./_ssr/card-DA_X49PA.mjs";
import { t as SmartShell } from "./_ssr/smart-shell-CiYZ4TBe.mjs";
import { t as CheckoutPanel } from "./_ssr/checkout-panel-BxeX8KWm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-T-f_FxPx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FALLBACK = "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80";
function Detail() {
	const { id } = Route$20.useParams();
	const navigate = useNavigate();
	const user = useCurrentFanectoUser();
	const listing = useFanecto((s) => s.roommateListings.find((l) => l.id === id));
	const connections = useFanecto((s) => s.roommateConnections);
	const connection = useFanecto((s) => getActiveRoommateConnection(id, user?.id ?? "", s.roommateConnections));
	const conversations = useFanecto((s) => s.conversations);
	const [active, setActive] = (0, import_react.useState)(0);
	const [pay, setPay] = (0, import_react.useState)(false);
	const [paying, setPaying] = (0, import_react.useState)(false);
	if (!listing) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartShell, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl",
				children: "Post not found"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-4",
				variant: "outline",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/roommates",
					children: "Back to roommates"
				})
			})]
		})
	});
	const images = listing.images?.length ? listing.images : [FALLBACK];
	const isOwner = user?.id === listing.creatorId;
	const conv = conversations.find((c) => c.context === "roommate" && c.roommateListingId === id && user && c.participantIds.includes(user.id));
	const chatOpen = canAccessRoommateChat(connection);
	const isListingUnavailable = !isRoommateListingAvailableForConnection(listing, connections);
	const hasReservation = hasActiveRoommateReservation(id, connections);
	const canRequest = !isOwner && !paying && listing.status === "active" && isRoommateListingAvailableForConnection(listing, connections) && !(connection && (connection.status === "pending" || connection.status === "accepted"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartShell, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl space-y-6 pb-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/roommates",
					className: "text-sm text-muted-foreground hover:text-foreground",
					children: "← Roommates"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-2 lg:grid-cols-[1.4fr_0.6fr]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "overflow-hidden rounded-2xl bg-secondary",
							onClick: () => setActive((a) => (a + 1) % images.length),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: images[active] ?? images[0],
								alt: "",
								className: "aspect-[16/10] w-full object-cover"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden gap-2 lg:grid lg:grid-rows-2",
							children: [images.slice(1, 3).map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActive(i + 1),
								className: "overflow-hidden rounded-2xl bg-secondary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src,
									alt: "",
									className: "size-full object-cover"
								})
							}, src)), images.length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "rounded-2xl bg-secondary" }) : null]
						}),
						images.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-2 overflow-x-auto lg:hidden",
							children: images.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActive(i),
								className: "shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src,
									alt: "",
									className: cn("size-16 rounded-lg object-cover", i === active ? "ring-2 ring-primary" : "opacity-70")
								})
							}, src))
						}) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-8 lg:grid-cols-[1.15fr_0.85fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
									children: "Roommate opportunity"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-1 font-display text-3xl font-medium leading-tight",
									children: listing.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-muted-foreground",
									children: listing.location
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
										label: "Housing",
										value: listing.housingType ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
										label: "Contribution",
										value: `${formatNaira(listing.budget)}/yr`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
										label: "Spaces",
										value: `${listing.roommatesWanted} available`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
										label: "Move-in",
										value: formatDate(listing.moveIn)
									})
								]
							}),
							listing.amenities?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-medium",
								children: "Hostel amenities"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2",
								children: listing.amenities.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-primary",
										"aria-hidden": true,
										children: "✓"
									}), a]
								}, a))
							})] }) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-medium",
								children: "About the arrangement"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground",
								children: listing.bio
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "flex gap-4 rounded-2xl border border-border p-4",
								children: [listing.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: listing.avatarUrl,
									alt: "",
									className: "size-16 shrink-0 rounded-full object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex size-16 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-medium",
									children: listing.displayName.slice(0, 1)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium",
										children: listing.displayName
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: [
											listing.gender ? listing.gender.charAt(0).toUpperCase() + listing.gender.slice(1) : null,
											listing.occupation,
											listing.level
										].filter(Boolean).join(" · ")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted-foreground",
										children: listing.school
									}),
									listing.lookingFor ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2 text-sm",
										children: [
											"Looking for:",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium capitalize",
												children: listing.lookingFor === "any" ? "Any gender" : listing.lookingFor
											})
										]
									}) : null
								] })]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						className: "sticky top-20 space-y-3 p-5",
						children: isOwner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: "Your post"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Free to post. Review requests from Roommates → Requests. Chat opens only after you accept."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								className: "w-full",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/roommates",
									children: "Manage requests"
								})
							})
						] }) : chatOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-primary",
								children: connection?.status === "accepted" ? "Connection accepted" : "Request pending"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: connection?.status === "accepted" ? "The post owner has accepted your roommate request." : "Your connection request has been sent. You can now chat while they decide whether to accept or decline."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: "w-full",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/messages",
									search: conv ? { c: conv.id } : void 0,
									children: "Open chat"
								})
							})
						] }) : connection?.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: "Request pending"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Your connection request is being reviewed. A pending request reserves this listing while the owner decides."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								className: "w-full",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/messages",
									search: conv ? { c: conv.id } : void 0,
									children: "Open chat"
								})
							})
						] }) : connection?.status === "declined" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: "Request declined"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "The post owner has declined your request. You can continue browsing other roommate listings."
						})] }) : listing.status !== "active" || hasReservation || isListingUnavailable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: "Listing unavailable"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: hasReservation ? "Someone is currently reviewing a roommate connection request for this listing." : "This post is not available for new connection requests right now."
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground",
								children: "Connection fee"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-3xl font-semibold tabular-nums",
								children: formatNaira(ROOMMATE_CONNECTION_FEE)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "The ₦3,000 connection fee lets you start a conversation with the person who created this post. They can accept or decline your request. Payment does not guarantee acceptance."
							}),
							pay ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckoutPanel, {
								title: "Roommate connection",
								lines: [{
									label: "Connection fee",
									value: ROOMMATE_CONNECTION_FEE
								}],
								total: ROOMMATE_CONNECTION_FEE,
								disclaimer: "This fee lets you start a conversation immediately. The owner still decides whether to accept your request."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								className: "mt-2 w-full",
								onClick: () => setPay(false),
								disabled: paying,
								children: "Cancel"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "w-full",
								disabled: !canRequest || paying,
								onClick: () => {
									if (!user) {
										navigate({ to: "/login" });
										return;
									}
									setPay(true);
								},
								children: paying ? "Processing payment…" : "Connect — ₦3,000"
							})
						] })
					}) })]
				})
			]
		})
	});
}
function Info({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-secondary/60 px-3 py-2.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] uppercase tracking-[0.1em] text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-0.5 text-sm font-medium",
			children: value
		})]
	});
}
//#endregion
export { Detail as component };
