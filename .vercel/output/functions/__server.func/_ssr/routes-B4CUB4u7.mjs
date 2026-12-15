import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto } from "./store-OgMMsW-e.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { B as Eye, F as House, U as ClipboardCheck, W as CircleCheck, Z as Building2, d as ShieldCheck, g as Search, n as Wallet, r as Users, tt as ArrowRight } from "../_libs/lucide-react.mjs";
import { n as PublicShell } from "./router-DJGPwF_0.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as PropertyCard } from "./property-card-8pAtXoxo.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-B4CUB4u7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HomePage() {
	const properties = useFanecto((s) => s.properties);
	const featured = (0, import_react.useMemo)(() => properties.filter((p) => p.status === "published").slice(0, 6), [properties]);
	const [q, setQ] = (0, import_react.useState)("");
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PublicShell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative isolate overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=2000&q=80",
					alt: "",
					className: "h-full w-full object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-charcoal/60" })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 sm:py-24 lg:py-28",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-card/70",
						children: "Nigerian housing · Trust first"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "max-w-3xl font-display text-4xl font-medium leading-[1.08] text-card sm:text-5xl lg:text-6xl",
						children: "Find a home you can actually trust."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-xl text-base text-card/85 sm:text-lg",
						children: "Search real listings, understand who listed them, book a physical inspection, and pay with fees shown upfront — no hidden charges at checkout."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex w-full max-w-xl flex-col gap-2 rounded-2xl bg-card p-2 shadow-[var(--shadow-lift)] sm:flex-row sm:items-center",
						onSubmit: (e) => {
							e.preventDefault();
							navigate({
								to: "/properties",
								search: { q }
							});
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: "Search Yaba, Akoka, Wuse 2, campus…",
							"aria-label": "Search area",
							className: "border-0 bg-transparent shadow-none focus-visible:ring-0"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							className: "shrink-0 sm:px-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "mr-2 size-4" }), "Search homes"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-3 text-sm text-card/75",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-4" }), " Identity checks"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" }), " Physical inspections"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-4" }), " Transparent fees"]
							})
						]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-b border-border bg-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "size-5" }),
						title: "Homes first",
						body: "Browse real units by area and budget before you talk to anyone."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-5" }),
						title: "Clear trust signals",
						body: "Identity, business, and listing review shown separately — never one vague “verified” badge."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "size-5" }),
						title: "Inspect before you pay",
						body: "Book a physical inspection. Report comes first; rent payment is optional after."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustTile, {
						icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-5" }),
						title: "Fees shown upfront",
						body: "5% platform fee on rent paid through Fanecto. No surprise service charges at checkout."
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-6xl px-4 py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
					children: "Marketplace"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-1 font-display text-3xl font-medium tracking-tight",
					children: "Featured homes"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/properties",
						children: ["View all homes ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-1 size-4" })]
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
				children: featured.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PropertyCard, { property: p }, p.id))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			id: "pricing",
			className: "border-y border-border bg-secondary/40",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
								children: "Pricing"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 font-display text-3xl font-medium tracking-tight",
								children: "Simple, transparent fees"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-muted-foreground",
								children: "No agent subscription plans. No hidden platform charges on the listing form. What you see below is what applies when money moves through Fanecto."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-10 grid gap-6 md:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
								title: "Rental through Fanecto",
								price: "5%",
								unit: "of annual rent",
								points: [
									"Shown clearly before you pay",
									"Landlord listing form shows annual rent only",
									"Agent commission (if any) is separate",
									"No Fanecto wallet or stored balance"
								],
								cta: {
									label: "Browse homes",
									to: "/properties"
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
								title: "Roommate connection",
								price: "₦3,000",
								unit: "one-time",
								points: [
									"Posting a roommate listing is free",
									"The person who wants to connect pays",
									"Chat first, pay after you accept a quote",
									"No roommate reviews"
								],
								cta: {
									label: "Find roommates",
									to: "/roommates"
								},
								highlight: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceCard, {
								title: "Physical inspection",
								price: "Per job",
								unit: "fee set per inspector",
								points: [
									"Negotiate in chat, then accept a payment request",
									"80% to inspector · 20% to Fanecto",
									"Structured report, not a legal title check",
									"Walk away free if the unit isn’t right"
								],
								cta: {
									label: "How inspections work",
									to: "/how-it-works"
								}
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-8 text-center text-xs text-muted-foreground",
						children: "Fanecto does not claim legal ownership or title verification from uploaded documents. Inspections confirm condition and listing accuracy — not legal title."
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "mx-auto max-w-6xl px-4 py-16",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-10 lg:grid-cols-2 lg:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
						children: "How it works"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-display text-3xl font-medium tracking-tight",
						children: "Discover → inspect → pay → settle"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-8 space-y-5",
						children: [
							{
								n: "1",
								t: "Discover",
								d: "Search by area, campus, budget and type. Open a listing to see provider and property trust signals."
							},
							{
								n: "2",
								t: "Inspect",
								d: "Request an inspector, negotiate in chat, accept a payment request, then review the report before renting."
							},
							{
								n: "3",
								t: "Connect",
								d: "Message landlords or agents on-platform. Rental chats stay on Fanecto so the 5% fee isn’t sidestepped."
							},
							{
								n: "4",
								t: "Transact",
								d: "Pay rent through Fanecto with the 5% fee itemised. Provider settlement is handled separately from your total."
							}
						].map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground",
								children: step.n
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: step.t
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-sm text-muted-foreground",
								children: step.d
							})] })]
						}, step.n))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/how-it-works",
							children: ["Full journey ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-1 size-4" })]
						})
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-hidden rounded-3xl shadow-[var(--shadow-lift)]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1400&q=80",
						alt: "Apartment interior",
						className: "aspect-[4/3] w-full object-cover"
					})
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-y border-border bg-card",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-16",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
						children: "Who Fanecto is for"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-display text-3xl font-medium tracking-tight",
						children: "One platform, clear roles"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudienceCard, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-5" }),
							title: "Students",
							body: "Find housing near campus, inspect before you pay, connect with roommates, and manage payments in one place.",
							to: "/register"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudienceCard, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "size-5" }),
							title: "Apartment seekers",
							body: "Search beyond student housing with the same trust signals, inspections and transparent checkout.",
							to: "/register"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudienceCard, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "size-5" }),
							title: "Landlords & agents",
							body: "List units with annual rent, manage availability, optional agent agreements, and receive settlements.",
							to: "/register"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudienceCard, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "size-5" }),
							title: "Inspectors",
							body: "Accept jobs in your service area, submit structured reports, and earn 80% of each inspection fee.",
							to: "/register"
						})
					]
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto grid max-w-6xl gap-6 px-4 py-16 lg:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lift rounded-3xl bg-secondary/50 p-8 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-5 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-4 font-display text-2xl",
						children: "Roommates without the dating energy"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Students post for free. Connecting costs ₦3,000. Chat opens after payment. Housing compatibility only — no roommate reviews."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "mt-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/roommates",
							children: "Browse roommate listings"
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lift rounded-3xl bg-card p-8 shadow-[var(--shadow-border)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, { className: "size-5 text-primary" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-4 font-display text-2xl",
						children: "Landlords list directly"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Agents are optional. Only verified agents can publish. Commission is negotiated on Fanecto and becomes active only when both sides accept."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "mt-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register",
							children: "List a property"
						})
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-t border-border bg-secondary/30",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-3xl px-4 py-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground",
						children: "FAQ"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 text-center font-display text-3xl font-medium tracking-tight",
						children: "Common questions"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
						className: "mt-10 space-y-6",
						children: FAQS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "font-semibold",
								children: f.q
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-2 text-sm text-muted-foreground",
								children: f.a
							})]
						}, f.q))
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "mx-auto max-w-6xl px-4 py-16",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-3xl bg-charcoal px-6 py-12 text-center text-card sm:px-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl font-medium tracking-tight sm:text-4xl",
						children: "Ready to find a home with fewer surprises?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-3 max-w-xl text-sm text-card/75",
						children: "Start with a search, or create an account for your role — student, seeker, landlord, agent or inspector."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "lg",
							variant: "secondary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/properties",
								children: "Browse homes"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "lg",
							className: "border border-card/20 bg-transparent text-card hover:bg-card/10",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register",
								children: "Create account"
							})
						})]
					})
				]
			})
		})
	] });
}
var FAQS = [
	{
		q: "Does Fanecto verify legal ownership of a property?",
		a: "No. Fanecto reviews identity, business documents where relevant, and listing evidence. That is not a legal title guarantee. Always treat ownership claims with care."
	},
	{
		q: "What does the 5% fee cover?",
		a: "When rent is paid through Fanecto, a 5% platform fee is calculated on the annual rent and shown before you pay. It is not added as a hidden service charge on the landlord’s listing form."
	},
	{
		q: "Do I have to use an agent?",
		a: "No. Landlords can list directly. Agents are optional and must be verified before publishing. Any agent commission is separate from Fanecto’s 5% platform fee."
	},
	{
		q: "How do roommate connections work?",
		a: "Posting is free. The person who wants to connect pays ₦3,000 once. After payment, chat unlocks. There are no roommate reviews."
	},
	{
		q: "Is an inspection required before renting?",
		a: "Inspection is strongly recommended and available before you commit, but you choose whether to proceed after the report. Inspection is about condition and listing accuracy — not legal title."
	}
];
function TrustTile({ icon, title, body }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-0.5 text-primary",
			children: icon
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-sm text-muted-foreground",
			children: body
		})] })]
	});
}
function PriceCard({ title, price, unit, points, cta, highlight }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-col rounded-3xl p-6 shadow-[var(--shadow-border)] ${highlight ? "bg-charcoal text-card" : "bg-card"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `text-xs font-semibold uppercase tracking-[0.12em] ${highlight ? "text-card/60" : "text-muted-foreground"}`,
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 font-display text-4xl font-medium tracking-tight",
				children: price
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: `mt-1 text-sm ${highlight ? "text-card/70" : "text-muted-foreground"}`,
				children: unit
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 flex-1 space-y-2.5",
				children: points.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: `mt-0.5 size-4 shrink-0 ${highlight ? "text-card/80" : "text-primary"}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: highlight ? "text-card/90" : "text-muted-foreground",
						children: p
					})]
				}, p))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-8 w-full",
				variant: highlight ? "secondary" : "outline",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: cta.to,
					children: cta.label
				})
			})
		]
	});
}
function AudienceCard({ icon, title, body, to }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: "lift group flex flex-col rounded-2xl bg-background p-5 shadow-[var(--shadow-border)] transition-shadow hover:shadow-[var(--shadow-lift)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "text-primary",
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mt-3 font-semibold group-hover:text-primary",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 flex-1 text-sm text-muted-foreground",
				children: body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "mt-4 inline-flex items-center text-sm font-medium text-primary",
				children: ["Get started ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-1 size-3.5" })]
			})
		]
	});
}
//#endregion
export { HomePage as component };
