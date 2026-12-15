import { i as __toESM } from "./_runtime.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { S as useRouter, b as Link, x as useNavigate } from "./_libs/@tanstack/react-router+[...].mjs";
import { A as rentalFee, D as propertyTypeLabel, F as useFanecto, P as useCurrentFanectoUser, f as formatDate, j as rentalTotal, l as bedsLabel, m as formatNaira } from "./_ssr/store-OgMMsW-e.mjs";
import { t as cn } from "./_ssr/utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./_ssr/button-Ca5uUffC.mjs";
import { E as MessageSquare, I as Heart, O as MapPin, R as Flag, p as Share2 } from "./_libs/lucide-react.mjs";
import { n as toast } from "./_libs/sonner.mjs";
import { m as Route$22 } from "./_ssr/router-DJGPwF_0.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./_ssr/dialog-DfqAVM-6.mjs";
import { t as Label } from "./_ssr/label---QV-ry4.mjs";
import { t as Textarea } from "./_ssr/textarea-B7oj93kz.mjs";
import { t as Card } from "./_ssr/card-DA_X49PA.mjs";
import { t as SmartShell } from "./_ssr/smart-shell-hE8b_jZl.mjs";
import { t as CheckoutPanel } from "./_ssr/checkout-panel-VpcTO_Vy.mjs";
import { t as Stars } from "./_ssr/stars-CgoZnYLB.mjs";
import { n as IdentityVerifiedBadge, r as InspectedBadge, t as FanectoVerifiedBadge } from "./_ssr/badges-BR2sVah-.mjs";
import { n as formatFeeRange } from "./_ssr/inspector-onboarding-CsjMnmJl.mjs";
import { c as googleMapsApiKey, l as hasValidCoordinates } from "./_ssr/location-CkOnKebV.mjs";
import { t as INSPECTION_DISCLAIMER } from "./_ssr/types-BVzXqA-w.mjs";
import { n as sortInspectors, t as selectInspectorStats } from "./_ssr/inspector-stats-CIDB0E6Q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-CrYThgfO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var toUrlNumber = (value) => Number(value.toFixed(6));
/**
* Read-only public map for a listing. Renders the confirmed pin exactly as the
* landlord placed it (source of truth: saved latitude/longitude) alongside the
* address text, so seekers and inspectors can orient themselves without
* guessing from prose. Returns nothing when no valid pin was ever saved —
* coordinates are never invented for display.
*/
function PropertyMap({ latitude, longitude, address, area, city, className }) {
	if (!hasValidCoordinates(latitude, longitude)) return null;
	const lat = latitude;
	const lng = longitude;
	const lat6 = toUrlNumber(lat);
	const lng6 = toUrlNumber(lng);
	const span = .01;
	const bbox = [
		lng - span,
		lat - span,
		lng + span,
		lat + span
	].map((v) => v.toFixed(6)).join("%2C");
	const label = address?.trim() || [area, city].filter(Boolean).join(", ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: className ?? "mt-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Location"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 flex items-start gap-1.5 text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-0.5 size-4 shrink-0 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 break-words",
					children: [label || "Exact pin set by the lister", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-xs text-muted-foreground/80",
						children: "Exact pin placed by the lister — use it for directions and transport quotes."
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 overflow-hidden rounded-2xl border border-border",
				children: googleMapsApiKey() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
					title: "Property location on Google Maps",
					className: "h-64 w-full border-0",
					loading: "lazy",
					referrerPolicy: "no-referrer-when-downgrade",
					src: `https://www.google.com/maps?q=${lat6},${lng6}&z=16&output=embed&key=${encodeURIComponent(googleMapsApiKey())}`
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
					title: "Property location on OpenStreetMap",
					className: "h-64 w-full border-0",
					loading: "lazy",
					referrerPolicy: "no-referrer-when-downgrade",
					src: `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat6}%2C${lng6}`
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: googleMapsApiKey() ? `https://www.google.com/maps?q=${lat6},${lng6}` : `https://www.openstreetmap.org/?mlat=${lat6}&mlon=${lng6}#map=17/${lat6}/${lng6}`,
				target: "_blank",
				rel: "noreferrer",
				className: "mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline",
				children: googleMapsApiKey() ? "Open this pin in Google Maps" : "Open this pin in OpenStreetMap"
			})
		]
	});
}
function propertyBackFallback(role) {
	switch (role) {
		case "inspector": return "/inspector/inspections";
		case "landlord": return "/landlord/properties";
		case "agent": return "/agent/properties";
		case "admin": return "/admin/properties";
		default: return "/properties";
	}
}
function PropertyBackLink() {
	const navigate = useNavigate();
	const router = useRouter();
	const user = useCurrentFanectoUser();
	const search = Route$22.useSearch();
	const from = typeof search.from === "string" && search.from.startsWith("/") ? search.from : void 0;
	const fallback = propertyBackFallback(user?.role);
	const label = from?.includes("/inspector/inspections") ? "← Inspection" : from?.includes("/inspections") ? "← Inspection" : from?.includes("/saved") ? "← Saved" : from?.includes("/landlord") ? "← Listings" : from?.includes("/agent") ? "← Listings" : from?.includes("/messages") ? "← Messages" : from === "/properties" || from?.startsWith("/properties?") ? "← All homes" : "← Back";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: () => {
			if (from) {
				navigate({ to: from });
				return;
			}
			try {
				if (router.history.canGoBack?.()) {
					router.history.back();
					return;
				}
			} catch {}
			if (typeof window !== "undefined" && window.history.length > 1) {
				window.history.back();
				return;
			}
			navigate({ to: fallback });
		},
		className: "text-sm text-muted-foreground transition-colors hover:text-foreground",
		children: label
	});
}
function PropertyDetailPage() {
	const { id } = Route$22.useParams();
	const navigate = useNavigate();
	const property = useFanecto((s) => s.properties.find((p) => p.id === id));
	const landlord = useFanecto((s) => s.users.find((u) => u.id === property?.landlordId));
	const agent = useFanecto((s) => s.users.find((u) => u.id === property?.agentId));
	const provider = agent ?? landlord;
	const reviews = useFanecto((s) => s.reviews.filter((r) => r.targetUserId === provider?.id && r.status === "visible"));
	const inspectionsAll = useFanecto((s) => s.inspections);
	const reviewsAll = useFanecto((s) => s.reviews);
	const inspectorsPool = useFanecto((s) => {
		const active = s.users.filter((u) => u.role === "inspector" && u.accountStatus === "active");
		const area = property?.area ?? "";
		const city = property?.city ?? "";
		const local = active.filter((u) => (u.serviceAreas?.length ? u.serviceAreas.some((a) => a.toLowerCase().includes(area.toLowerCase()) || area.toLowerCase().includes(a.toLowerCase())) : false) || u.city === city || !u.serviceAreas?.length);
		return local.length ? local : active;
	});
	const [sortMode, setSortMode] = (0, import_react.useState)("recommended");
	const list = (0, import_react.useMemo)(() => {
		const stats = new Map(inspectorsPool.map((u) => [u.id, selectInspectorStats(u, inspectionsAll, reviewsAll)]));
		return sortInspectors(inspectorsPool, sortMode, stats, property?.area, property?.city);
	}, [
		inspectorsPool,
		inspectionsAll,
		reviewsAll,
		sortMode,
		property?.area,
		property?.city
	]);
	const saved = useFanecto((s) => s.savedIds.includes(id));
	const toggleSave = useFanecto((s) => s.toggleSave);
	const user = useCurrentFanectoUser();
	const startRentalConversation = useFanecto((s) => s.startRentalConversation);
	useFanecto((s) => s.bookAndPayInspection);
	const startInspectionInquiry = useFanecto((s) => s.startInspectionInquiry);
	const fileReport = useFanecto((s) => s.fileReport);
	const [active, setActive] = (0, import_react.useState)(0);
	const [lightbox, setLightbox] = (0, import_react.useState)(false);
	const [inspectOpen, setInspectOpen] = (0, import_react.useState)(false);
	const [payOpen, setPayOpen] = (0, import_react.useState)(false);
	const [reportOpen, setReportOpen] = (0, import_react.useState)(false);
	const [inspectorId, setInspectorId] = (0, import_react.useState)(null);
	const [reportReason, setReportReason] = (0, import_react.useState)("");
	const searchParams = Route$22.useSearch();
	(0, import_react.useEffect)(() => {
		if (searchParams.inspect === "1") {
			setInspectOpen(true);
			if (searchParams.i) setInspectorId(searchParams.i);
		}
	}, [searchParams.inspect, searchParams.i]);
	if (!property) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SmartShell, {
		allow: [
			"student",
			"seeker",
			"landlord",
			"agent",
			"inspector",
			"admin"
		],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-20",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl",
				children: "Listing not found"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				onClick: () => window.history.length > 1 ? window.history.back() : void navigate({ to: "/properties" }),
				children: "Back"
			})]
		})
	});
	const available = property.status === "published";
	const selectedInspector = list.find((i) => i.id === inspectorId);
	function requireSeeker(action) {
		if (!user) {
			toast.message("Sign in as a student or apartment seeker to continue.");
			navigate({ to: "/login" });
			return;
		}
		if (user.role !== "student" && user.role !== "seeker") {
			toast.message("Switch to a student or seeker persona for this journey.");
			return;
		}
		action();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SmartShell, {
		allow: [
			"student",
			"seeker",
			"landlord",
			"agent",
			"inspector",
			"admin"
		],
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyBackLink, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 lg:hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setLightbox(true),
							className: "block w-full overflow-hidden rounded-3xl",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: property.images[active] ?? property.images[0],
								alt: "",
								className: "media h-64 w-full object-cover sm:h-80"
							})
						}), property.images.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex gap-2 overflow-x-auto pb-1",
							children: property.images.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setActive(i),
								className: "shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src,
									alt: "",
									className: cn("media size-16 rounded-lg object-cover transition-opacity duration-150", i === active ? "ring-2 ring-primary" : "opacity-70")
								})
							}, src))
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 hidden grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl lg:grid",
						children: property.images.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setActive(i);
								setLightbox(true);
							},
							className: cn("relative min-h-28 overflow-hidden", i === 0 ? "col-span-2 row-span-2 min-h-80" : ""),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src,
								alt: "",
								className: "media h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.03]"
							})
						}, src))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectedBadge, { inspected: property.inspected }), !available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium",
									children: property.status === "rented" ? "Rented" : "Unavailable"
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "mt-3 font-display text-3xl font-medium tracking-tight sm:text-4xl",
								children: property.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-muted-foreground",
								children: [
									property.area,
									", ",
									property.city,
									" · ",
									propertyTypeLabel(property.type),
									" · ",
									bedsLabel(property.bedrooms),
									" ·",
									" ",
									property.bathrooms,
									" bath"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 text-3xl font-semibold tabular-nums",
								children: [formatNaira(property.annualRent), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "ml-2 text-sm font-normal text-muted-foreground",
									children: "per year"
								})]
							}),
							property.serviceCharge ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"Service charge ",
									formatNaira(property.serviceCharge),
									" / year"
								]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-8 space-y-3 text-[15px] leading-relaxed text-foreground/90",
								children: property.description.split("\n").map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p }, p))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyMap, {
								className: "mt-8",
								latitude: property.latitude,
								longitude: property.longitude,
								address: property.addressHint,
								area: property.area,
								city: property.city
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-10 font-display text-2xl",
								children: "Amenities"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3",
								children: property.amenities.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "rounded-lg bg-card px-3 py-2 shadow-[var(--shadow-border)]",
									children: a
								}, a))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-10 font-display text-2xl",
								children: "Who is listing this"
							}),
							provider ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "mt-3 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: provider.avatar,
										alt: "",
										className: "size-12 rounded-full object-cover"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "font-semibold",
												children: provider.displayName
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: agent ? "Verified agent (authorised)" : "Landlord · lists directly"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-2 flex flex-wrap gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, { user: provider }), provider.verificationStatus === "verified" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdentityVerifiedBadge, { compact: true }) : null]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
												value: provider.rating,
												count: provider.reviewCount
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 text-sm text-muted-foreground",
												children: provider.bio
											})
										]
									})]
								}), agent && landlord ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 text-xs text-muted-foreground",
									children: [
										"Owner: ",
										landlord.displayName,
										". Agent subscription plans are not part of Fanecto."
									]
								}) : null]
							}) : null,
							reviews.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-2xl",
									children: "Reviews of this provider"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-3 space-y-3",
									children: reviews.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "rounded-xl bg-card p-4 shadow-[var(--shadow-border)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, { value: r.rating }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-sm",
											children: r.text
										})]
									}, r.id))
								})]
							}) : null,
							property.inspected && property.lastInspectedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-8 text-xs text-muted-foreground",
								children: [
									"Last physical inspection ",
									formatDate(property.lastInspectedAt),
									". ",
									INSPECTION_DISCLAIMER
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-8 text-xs text-muted-foreground",
								children: "This home has not been inspected through Fanecto yet. Inspection confirms physical condition, not legal ownership."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							className: "lg:sticky lg:top-24 lg:self-start",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
								className: "p-5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-sm text-muted-foreground",
										children: ["Available from ", formatDate(property.availableFrom)]
									}),
									!available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm",
										children: "This listing is no longer available for new applications."
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 flex flex-col gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												onClick: () => requireSeeker(() => {
													setInspectOpen(true);
												}),
												children: "Book an inspection"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												variant: "outline",
												onClick: () => requireSeeker(async () => {
													const r = await startRentalConversation(property.id);
													if (!r.ok || !r.conversationId) {
														toast.error(r.error ?? "Could not open a conversation.");
														return;
													}
													toast.message("Conversation opened. Rental chats warn if you try to move payment off Fanecto.");
													navigate({
														to: "/messages",
														search: { c: r.conversationId }
													});
												}),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-4" }), " Message"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "charcoal",
												onClick: () => requireSeeker(() => setPayOpen(true)),
												children: "Pay rent through Fanecto"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-4 flex gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "ghost",
												size: "icon",
												"aria-label": "Save",
												onClick: () => toggleSave(property.id),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("size-4", saved && "fill-primary text-primary") })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "ghost",
												size: "icon",
												"aria-label": "Share",
												onClick: () => {
													navigator.clipboard?.writeText(window.location.href);
													toast.success("Link copied");
												},
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												variant: "ghost",
												size: "icon",
												"aria-label": "Report",
												onClick: () => setReportOpen(true),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, { className: "size-4" })
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-xs text-muted-foreground",
										children: "Fanecto fee on rent paid here is 5% of total rent, shown before you pay. Rent is captured by the backend's payment provider — until one is configured, the server records a mock capture."
									})
								]
							})
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: inspectOpen,
				onOpenChange: setInspectOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90vh] overflow-y-auto sm:max-w-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Book a physical inspection" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Choose an inspector and start a conversation. Discuss timing, the inspection fee and any transport cost. The inspector will send a formal quote — you only pay after you accept it. Payment does not grant property access; the landlord or authorised agent must still approve the visit." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-xs text-muted-foreground",
								htmlFor: "insp-sort",
								children: "Sort"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "insp-sort",
								className: "h-9 flex-1 rounded-lg border border-border bg-background px-2 text-sm",
								value: sortMode,
								onChange: (e) => setSortMode(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "recommended",
										children: "Recommended"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "highest_rated",
										children: "Highest rated"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "most_experienced",
										children: "Most experienced"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "soonest",
										children: "Soonest available"
									})
								]
							})]
						}),
						list.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground",
							children: "No inspectors cover this area yet. Try another listing or check back soon."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-3",
							children: list.map((ins) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setInspectorId(ins.id),
								className: cn("w-full rounded-xl border p-3 text-left transition-colors", inspectorId === ins.id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/40"),
								children: [inspectorId === ins.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mb-1 text-[10px] font-semibold uppercase tracking-wide text-primary",
									children: "Selected"
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: ins.avatar,
										alt: "",
										className: "size-11 shrink-0 rounded-full object-cover ring-1 ring-border"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-medium",
												children: ins.displayName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, {
												user: ins,
												compact: true
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectorCardMeta, {
											inspector: ins,
											inspections: inspectionsAll,
											reviews: reviewsAll
										})]
									})]
								})]
							}) }, ins.id))
						}),
						selectedInspector ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 border-t border-border pt-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/people/$id",
									params: { id: selectedInspector.id },
									search: { from: `/properties/${property.id}?inspect=1&i=${selectedInspector.id}` },
									children: "View profile"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								onClick: async () => {
									const res = await startInspectionInquiry(property.id, selectedInspector.id);
									if (!res.ok) {
										toast.error(res.error ?? "Could not request inspection");
										return;
									}
									setInspectOpen(false);
									toast.success("Request sent. The inspector will send a quote with the fee and transport cost. Chat opens after you pay.");
									navigate({ to: "/inspections" });
								},
								children: "Request inspection"
							})]
						}) : null
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: payOpen,
				onOpenChange: setPayOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Pay rent through Fanecto" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					formatNaira(property.annualRent),
					" rent · Fanecto fee 5% = ",
					formatNaira(rentalFee(property.annualRent)),
					". Agent commission is not added unless an agreement specifies it — and Fanecto may only record that agreement."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckoutPanel, {
					title: "Rental payment",
					lines: [{
						label: "Annual rent",
						value: property.annualRent
					}, {
						label: "Fanecto fee (5%)",
						value: rentalFee(property.annualRent)
					}],
					total: rentalTotal(property.annualRent),
					disclaimer: "Availability is re-checked when a payment is committed. A failed uncaptured payment is not a refund."
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: reportOpen,
				onOpenChange: setReportOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Report this listing" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Reports go to Fanecto operations. Do not include National ID numbers." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "rep",
						children: "Reason"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "rep",
						value: reportReason,
						onChange: (e) => setReportReason(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: async () => {
							const r = await fileReport({
								reporterId: user?.id ?? "guest",
								targetType: "property",
								targetId: property.id,
								reason: reportReason || "Reported listing"
							});
							if (!r.ok) {
								toast.error(r.error ?? "Could not submit the report.");
								return;
							}
							setReportOpen(false);
							toast.success("Report submitted to operations.");
						},
						children: "Submit report"
					})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: lightbox,
				onOpenChange: setLightbox,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-4xl border-0 bg-charcoal p-2 text-card sm:rounded-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogHeader, {
							className: "sr-only",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: "Photo" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: property.images[active],
							alt: "",
							className: "max-h-[80vh] w-full rounded-xl object-contain"
						}),
						property.images.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2 px-2 pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								size: "sm",
								onClick: () => setActive((i) => i === 0 ? property.images.length - 1 : i - 1),
								children: "Previous"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "secondary",
								size: "sm",
								onClick: () => setActive((i) => (i + 1) % property.images.length),
								children: "Next"
							})]
						}) : null
					]
				})
			}),
			available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky bottom-0 z-20 border-t border-border bg-card p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "flex-1",
						onClick: () => requireSeeker(() => setInspectOpen(true)),
						children: "Inspect"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						className: "flex-1",
						onClick: () => requireSeeker(() => setPayOpen(true)),
						children: "Pay rent"
					})]
				})
			}) : null
		]
	});
}
function InspectorCardMeta({ inspector, inspections, reviews }) {
	const stats = selectInspectorStats(inspector, inspections, reviews);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-0.5",
			children: stats.hasReviews && stats.averageRating != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
				value: stats.averageRating,
				count: stats.reviewCount
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-xs text-muted-foreground",
				children: "No reviews yet"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: [stats.isNew ? "New to Fanecto" : `${stats.completedCount} completed inspection${stats.completedCount === 1 ? "" : "s"}`, stats.serviceAreas.length ? ` · ${stats.serviceAreas.slice(0, 3).join(", ")}${stats.serviceAreas.length > 3 ? ` +${stats.serviceAreas.length - 3}` : ""}` : ""]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: formatFeeRange(inspector) ? `Typical fee: ${formatFeeRange(inspector)}` : "Fee discussed before booking"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: "Final fee and transport are agreed in chat, then confirmed on a payment request."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-0.5 text-xs text-muted-foreground",
			children: "Availability not set"
		})
	] });
}
//#endregion
export { PropertyDetailPage as component };
