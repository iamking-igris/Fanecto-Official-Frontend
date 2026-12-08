import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, p as useRouterState, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, k as relativeTime, m as formatNaira, p as formatDateTime, u as canAccessRoommateChat } from "./store-CG2WkcED.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { A as Image, F as FileText, G as Calendar, H as ChevronLeft, _ as Receipt, b as Paperclip, f as ShieldAlert, g as Search, h as Send, k as Info, s as Square, t as X, v as Play, x as Mic, y as Pause, z as ClipboardCheck } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SheetHeader, i as SheetContent, o as SheetTitle, r as Sheet } from "./router-CCUoQubx.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-DfqAVM-6.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { n as isConversationUnread } from "./app-shell-PyeIABi7.mjs";
import { n as LockedChatBanner } from "./inspection-status-banners-BCrppKT5.mjs";
import { n as isPaymentIntegrationReady, t as PaymentPendingNotice } from "./payment-pending-CPBtZNns.mjs";
import { t as EmptyState } from "./empty-state-BNWC2wUZ.mjs";
import { i as ScrollAreaViewport, n as ScrollAreaScrollbar, r as ScrollAreaThumb, t as ScrollArea$1 } from "../_libs/radix-ui__react-scroll-area.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inbox-CEBcy879.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function pillFor(quote, access) {
	if (quote.status === "awaiting_student") return {
		label: "Awaiting your response",
		className: "bg-amber-50 text-amber-900"
	};
	if (quote.status === "accepted") return {
		label: "Accepted · payment due",
		className: "bg-primary/10 text-primary"
	};
	if (quote.status === "paid") {
		if (access === "approved") return {
			label: "Paid · access approved",
			className: "bg-emerald-50 text-emerald-900"
		};
		if (access === "declined") return {
			label: "Access refused · refund started",
			className: "bg-red-50 text-red-900"
		};
		return {
			label: "Paid · awaiting access approval",
			className: "bg-emerald-50 text-emerald-900"
		};
	}
	if (quote.status === "declined") return {
		label: "Declined",
		className: "bg-secondary text-muted-foreground"
	};
	if (quote.status === "superseded") return {
		label: "Replaced",
		className: "bg-secondary text-muted-foreground"
	};
	if (quote.status === "cancelled") return {
		label: "Withdrawn",
		className: "bg-secondary text-muted-foreground"
	};
	return {
		label: quote.status.replace(/_/g, " "),
		className: "bg-secondary text-muted-foreground"
	};
}
function InspectionQuoteCard({ quoteId, preview, mine }) {
	const user = useCurrentFanectoUser();
	const quote = useFanecto((s) => s.inspectionQuotes.find((q) => q.id === quoteId));
	const property = useFanecto((s) => quote ? s.properties.find((p) => p.id === quote.propertyId) : void 0);
	const inspection = useFanecto((s) => quote ? s.inspections.find((i) => i.id === quote.inspectionId) : void 0);
	const respondInspectionQuote = useFanecto((s) => s.respondInspectionQuote);
	const payInspectionQuote = useFanecto((s) => s.payInspectionQuote);
	const withdrawQuote = useFanecto((s) => s.withdrawQuote);
	const [splitOpen, setSplitOpen] = (0, import_react.useState)(Boolean(user?.role === "inspector"));
	const [busy, setBusy] = (0, import_react.useState)(false);
	const paymentReady = isPaymentIntegrationReady();
	if (!quote) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-2xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground",
		children: "Payment request unavailable"
	});
	const isStudent = user?.id === quote.studentId;
	const isInspector = user?.id === quote.inspectorId;
	const latest = useFanecto((s) => {
		return s.inspectionQuotes.filter((q) => q.inspectionId === quote.inspectionId).sort((a, b) => (b.version ?? 1) - (a.version ?? 1))[0]?.id === quote.id;
	});
	const muted = quote.status === "superseded" || quote.status === "cancelled" || quote.status === "declined";
	const pill = pillFor(quote, inspection?.propertyAuthorizationStatus);
	const showActions = !preview && latest && !muted;
	async function run(fn, okMsg) {
		if (busy) return;
		setBusy(true);
		try {
			const r = await fn();
			if (!r.ok) toast.error(r.error ?? "Something went wrong");
			else if (okMsg) toast.success(okMsg);
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "group",
		"aria-label": `Payment request, ${pill.label}, total ${formatNaira(quote.totalPayable)}`,
		className: cn("w-full max-w-[calc(100%-8px)] space-y-2.5 rounded-2xl border border-border bg-card p-3 shadow-sm sm:max-w-[420px] lg:max-w-[440px]", muted && "opacity-70", mine ? "rounded-br-md" : "rounded-bl-md"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 text-sm font-medium",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Receipt, { className: "size-4 text-primary" }),
						isStudent ? "Inspection payment request" : "Payment request",
						quote.version ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[10px] font-normal text-muted-foreground",
							children: ["v", quote.version]
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold", pill.className),
					children: pill.label
				})]
			}),
			property ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/properties/$id",
				params: { id: property.id },
				className: "flex items-center gap-2 rounded-xl bg-secondary/50 p-2 transition-colors hover:bg-secondary",
				children: [property.images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: property.images[0],
					alt: "",
					className: "hidden size-10 rounded-lg object-cover min-[360px]:block"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden size-10 rounded-lg bg-secondary min-[360px]:block" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-sm font-medium",
						children: property.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "truncate text-xs text-muted-foreground",
						children: [
							property.area,
							", ",
							property.city
						]
					})]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "size-3.5" }), formatDateTime(quote.scheduledAt)]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "space-y-1 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-muted-foreground",
							children: "Inspection fee"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: cn("tabular-nums", muted && "line-through"),
							children: formatNaira(quote.inspectionFee)
						})]
					}),
					quote.transportFee > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-muted-foreground",
							children: "Transport"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: cn("tabular-nums", muted && "line-through"),
							children: formatNaira(quote.transportFee)
						})]
					}) : null,
					quote.otherFee > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-muted-foreground",
							children: quote.otherLabel ?? "Other"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: cn("tabular-nums", muted && "line-through"),
							children: formatNaira(quote.otherFee)
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-3 border-t border-border pt-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "font-medium",
							children: "Total payable"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: cn("text-lg font-semibold tabular-nums", muted && "line-through text-muted-foreground"),
							children: formatNaira(quote.totalPayable)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-left text-xs text-muted-foreground underline-offset-2 hover:underline",
				onClick: () => setSplitOpen((v) => !v),
				children: splitOpen ? "Hide" : "How this is split"
			}),
			splitOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-0.5 rounded-lg bg-secondary/40 px-2.5 py-2 text-xs text-muted-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Fanecto 20%" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: formatNaira(quote.fanectoShare)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Inspector 80%" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "tabular-nums",
							children: formatNaira(quote.inspectorShare)
						})]
					}),
					quote.transportFee > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "pt-1 italic",
						children: "Transport treatment in the split is provisional."
					}) : null
				]
			}) : null,
			quote.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "line-clamp-2 text-xs text-muted-foreground",
				children: quote.note
			}) : null,
			quote.status === "awaiting_student" && isStudent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "You only pay after you accept. Payment doesn't give the inspector property access: the landlord or agent must still approve."
			}) : null,
			quote.status === "awaiting_student" && isInspector ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Waiting for the student's response."
			}) : null,
			quote.status === "paid" && inspection?.propertyAuthorizationStatus === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: ["Payment received. The landlord or agent must approve access before the visit.", isInspector ? " You can&apos;t visit yet." : ""]
			}) : null,
			showActions && isStudent && quote.status === "awaiting_student" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					className: "min-h-11 w-full sm:flex-1",
					disabled: busy,
					onClick: () => run(() => respondInspectionQuote(quote.id, "accept"), paymentReady ? "Quote accepted — complete payment" : "Quote accepted. Payment is pending backend connection."),
					children: paymentReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Accept & pay ", formatNaira(quote.totalPayable)] }) : "Accept"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					className: "min-h-11 w-full sm:flex-1",
					disabled: busy,
					onClick: () => {
						run(() => respondInspectionQuote(quote.id, "decline"));
						toast.message("Declined. No payment was taken.");
					},
					children: "Decline"
				})]
			}) : null,
			showActions && isStudent && quote.status === "accepted" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					className: "min-h-11 w-full",
					disabled: busy,
					onClick: () => run(async () => {
						const r = await payInspectionQuote(quote.id);
						if (r.ok && r.mock) {
							toast.message(r.note ?? "No payment provider is configured — the server recorded a mock capture.");
							return { ok: true };
						}
						return r;
					}, "Payment captured"),
					children: ["Pay ", formatNaira(quote.totalPayable)]
				}), paymentReady ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentPendingNotice, { compact: true })]
			}) : null,
			showActions && isInspector && ["awaiting_student", "accepted"].includes(quote.status) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				className: "min-h-11 w-full text-xs",
				disabled: busy,
				onClick: () => {
					if (!window.confirm("Withdraw this request?")) return;
					run(() => withdrawQuote(quote.id), "Request withdrawn");
				},
				children: "Withdraw request"
			}) : null,
			quote.status === "superseded" && quote.supersededBy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "See newer request in this conversation."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-[10px] text-muted-foreground",
				children: ["Sent ", formatDateTime(quote.createdAt)]
			})
		]
	});
}
var ScrollArea = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ScrollArea$1, {
	ref,
	className: cn("relative overflow-hidden", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollAreaViewport, {
		className: "h-full w-full rounded-[inherit]",
		children
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollAreaScrollbar, {
		orientation: "vertical",
		className: "flex touch-none select-none p-0.5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollAreaThumb, { className: "relative flex-1 rounded-full bg-border" })
	})]
}));
ScrollArea.displayName = ScrollArea$1.displayName;
var WHITESPACE = /\s+/g;
/** Strip common separators for phone matching without treating currency as phone. */
function normalizeForPhone(text) {
	return text.replace(/[()\-.\s]/g, "");
}
/**
* Nigerian / intl-looking mobiles — avoid matching pure rent amounts and FCT refs.
*/
function hasLikelyPhoneNumber(text) {
	const withoutMoney = text.replace(/₦\s?[\d,]+/gi, " ").replace(/\bFCT-[A-Z]+-\d+\b/gi, " ").replace(/\b(?:room|floor|flat|unit|apt|apartment)\s*#?\s*\d+\b/gi, " ").replace(/\b(?:ref(?:erence)?|id)\s*[:#]?\s*[\w-]+\b/gi, " ");
	const compact = normalizeForPhone(withoutMoney);
	if (/(?:^|[^\d])0[789]\d{9}(?:[^\d]|$)/.test(compact)) return true;
	if (/(?:^|[^\d])(?:\+?234)[789]\d{9}(?:[^\d]|$)/.test(compact)) return true;
	if (/\b0[789]0(?:\s|-)?\d{3}(?:\s|-)?\d{4}\b/.test(withoutMoney)) return true;
	if (/\b0[789]\d(?:\s|-)?\d{3}(?:\s|-)?\d{4}\b/.test(withoutMoney)) return true;
	return false;
}
function hasWhatsAppOrExternalMessenger(text) {
	const t = text.toLowerCase();
	if (/wa\.me\/\d+/i.test(text)) return true;
	if (/api\.whatsapp\.com/i.test(text)) return true;
	if (/https?:\/\/(www\.)?whatsapp\.com/i.test(text)) return true;
	if (/\bwhatsapp\b/.test(t) && /\b(me|my|message|msg|chat|call|dm|text|number|on)\b/.test(t)) return true;
	if (/\b(telegram|signal app|t\.me\/)\b/i.test(text) && /\b(message|chat|dm|add|contact)\b/i.test(text)) return true;
	if (/\b(call me|text me|dm me|message me on)\b/i.test(text) && hasLikelyPhoneNumber(text)) return true;
	return false;
}
function hasOffPlatformPaymentAsk(text) {
	const t = text.toLowerCase().replace(WHITESPACE, " ");
	const payOutside = /\b(pay|transfer|send)\b.{0,40}\b(outside|off|bypass|avoid|skip)\b.{0,20}\bfanecto\b/.test(t) || /\b(don'?t|do not|dont)\b.{0,20}\b(pay|use)\b.{0,20}\bfanecto\b/.test(t);
	const personalAccount = /\b(transfer|pay|send)\b.{0,30}\b(rent|money|cash)\b.{0,40}\b(my|personal)\b.{0,15}\b(account|bank|nuban)\b/.test(t) || /\b(account number|acct no|acc no|nuban)\b.{0,20}\d{10}/.test(t) || /\bpay (me|directly|to my)\b.{0,25}\b(bank|account|transfer)\b/.test(t);
	const externalPayLink = /\b(paystack\.me|flutterwave|opay\.me|palmpay)\b/i.test(text) && /\b(rent|pay|transfer)\b/i.test(text);
	return payOutside || personalAccount || externalPayLink;
}
/** Educational / harmless mentions should not warn. */
function isLikelyHarmless(text) {
	const t = text.toLowerCase();
	if (/\b(can i|how (do|can) i|should i)\b.{0,30}\bpay\b.{0,20}\bfanecto\b/.test(t)) return true;
	if (/^[^a-z]*the rent is ₦?[\d,]+/i.test(text.trim()) && !hasLikelyPhoneNumber(text)) return true;
	if (/\bwhatsapp\b/.test(t) && !/\b(me|my number|message me|call me|wa\.me)\b/.test(t) && !hasLikelyPhoneNumber(text)) return true;
	return false;
}
function analyzeMessageSafety(raw) {
	const text = raw.trim();
	if (!text) return {
		requiresWarning: false,
		kind: "none",
		severity: "none",
		reason: "",
		title: ""
	};
	if (isLikelyHarmless(text)) return {
		requiresWarning: false,
		kind: "none",
		severity: "none",
		reason: "",
		title: ""
	};
	if (hasOffPlatformPaymentAsk(text)) return {
		requiresWarning: true,
		kind: "off_platform_payment",
		severity: "high",
		title: "Be careful with off-platform payments",
		reason: "This message appears to ask for payment outside Fanecto. A direct transfer or payment through another service may not appear in your Fanecto records. If something goes wrong, we may not be able to verify the transaction or help you recover the money. Whenever the Fanecto payment option is available, use it for the transaction you are arranging."
	};
	if (hasWhatsAppOrExternalMessenger(text)) return {
		requiresWarning: true,
		kind: "external_messaging",
		severity: "caution",
		title: "Keep your conversation protected",
		reason: "Your message looks like it may move the conversation to WhatsApp or another app. We recommend keeping rental conversations on Fanecto so important details stay in one place. If you arrange a payment outside Fanecto, it may not appear in your records, and we may not be able to verify the payment."
	};
	if (hasLikelyPhoneNumber(text)) return {
		requiresWarning: true,
		kind: "contact_sharing",
		severity: "caution",
		title: "Keep your conversation protected",
		reason: "Your message looks like it may share a phone number. We recommend keeping rental conversations here so important details stay in one place. If you arrange a payment outside Fanecto, it may not appear in your Fanecto records, and we may not be able to verify the payment or help resolve a dispute."
	};
	return {
		requiresWarning: false,
		kind: "none",
		severity: "none",
		reason: "",
		title: ""
	};
}
var MAX_FILE_BYTES = 8388608;
var ALLOWED_MIME_PREFIXES = [
	"image/",
	"application/pdf",
	"text/",
	"audio/"
];
var ALLOWED_EXT = [
	".pdf",
	".png",
	".jpg",
	".jpeg",
	".gif",
	".webp",
	".txt",
	".doc",
	".docx"
];
function contextLabel(context) {
	switch (context) {
		case "rental": return "Property inquiry";
		case "inspection": return "Inspection";
		case "roommate": return "Roommate";
		case "agreement": return "Agreement";
		default: return "Chat";
	}
}
function formatBytes(n) {
	if (n < 1024) return `${n} B`;
	if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
	return `${(n / 1048576).toFixed(1)} MB`;
}
function attachmentKind(mime, name) {
	if (mime.startsWith("image/")) return "image";
	if (mime.startsWith("audio/")) return "audio";
	if (mime === "application/pdf" || name.toLowerCase().endsWith(".pdf")) return "document";
	return "other";
}
function isAllowedFile(file) {
	if (file.size > MAX_FILE_BYTES) return {
		ok: false,
		error: "File must be under 8 MB"
	};
	const lower = file.name.toLowerCase();
	const extOk = ALLOWED_EXT.some((e) => lower.endsWith(e));
	const mimeOk = ALLOWED_MIME_PREFIXES.some((p) => file.type.startsWith(p)) || !file.type;
	if (!extOk && !mimeOk) return {
		ok: false,
		error: "Unsupported file type"
	};
	return { ok: true };
}
function Inbox({ initialId }) {
	const user = useCurrentFanectoUser();
	const navigate = useNavigate();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const conversations = useFanecto((s) => s.conversations.filter((c) => user && c.participantIds.includes(user.id)));
	const messages = useFanecto((s) => s.messages);
	const users = useFanecto((s) => s.users);
	const properties = useFanecto((s) => s.properties);
	const inspections = useFanecto((s) => s.inspections);
	const roommateListings = useFanecto((s) => s.roommateListings);
	const roommateConnections = useFanecto((s) => s.roommateConnections);
	const sendMessage = useFanecto((s) => s.sendMessage);
	const markConversationRead = useFanecto((s) => s.markConversationRead);
	const acceptRoommate = useFanecto((s) => s.acceptRoommateConnection);
	const declineRoommate = useFanecto((s) => s.declineRoommateConnection);
	/** URL is source of truth when present */
	const urlId = initialId;
	const [localActive, setLocalActive] = (0, import_react.useState)(void 0);
	const active = urlId && conversations.some((c) => c.id === urlId) ? urlId : localActive;
	const [mobileChat, setMobileChat] = (0, import_react.useState)(Boolean(urlId));
	const [detailsOpen, setDetailsOpen] = (0, import_react.useState)(false);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [safetyWarning, setSafetyWarning] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [pendingFiles, setPendingFiles] = (0, import_react.useState)([]);
	const [fileError, setFileError] = (0, import_react.useState)(null);
	const [recording, setRecording] = (0, import_react.useState)(false);
	const [recordSecs, setRecordSecs] = (0, import_react.useState)(0);
	const [voicePreview, setVoicePreview] = (0, import_react.useState)(null);
	const [voiceError, setVoiceError] = (0, import_react.useState)(null);
	const [invalidId, setInvalidId] = (0, import_react.useState)(false);
	const bottomRef = (0, import_react.useRef)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const chunksRef = (0, import_react.useRef)([]);
	const recordTimerRef = (0, import_react.useRef)(null);
	const recordStartRef = (0, import_react.useRef)(0);
	const messagesBase = (0, import_react.useMemo)(() => {
		if (!user) return "/messages";
		if (user.role === "landlord") return "/landlord/messages";
		if (user.role === "agent") return "/agent/messages";
		if (user.role === "inspector") return "/inspector/messages";
		return "/messages";
	}, [user]);
	const setActiveConversation = (0, import_react.useCallback)((id, opts) => {
		setLocalActive(id);
		if (opts?.mobile !== void 0) setMobileChat(opts.mobile);
		else if (id) setMobileChat(true);
		setDraft("");
		setPendingFiles((prev) => {
			prev.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
			return [];
		});
		setFileError(null);
		if (voicePreview?.url) URL.revokeObjectURL(voicePreview.url);
		setVoicePreview(null);
		setVoiceError(null);
		stopRecordingInternal();
		const base = pathname.split("?")[0] || messagesBase;
		if (id) navigate({
			to: base,
			search: { c: id }
		});
		else navigate({
			to: base,
			search: {}
		});
	}, [
		navigate,
		pathname,
		messagesBase,
		voicePreview?.url
	]);
	function stopRecordingInternal() {
		try {
			mediaRecorderRef.current?.stop();
		} catch {}
		mediaRecorderRef.current = null;
		if (recordTimerRef.current) {
			window.clearInterval(recordTimerRef.current);
			recordTimerRef.current = null;
		}
		setRecording(false);
	}
	(0, import_react.useEffect)(() => {
		if (!urlId) {
			setInvalidId(false);
			if (!localActive && conversations[0]) setLocalActive(conversations[0].id);
			return;
		}
		const exists = conversations.some((c) => c.id === urlId);
		setInvalidId(!exists);
		if (exists) {
			setLocalActive(urlId);
			setMobileChat(true);
		}
	}, [
		urlId,
		conversations,
		localActive
	]);
	(0, import_react.useEffect)(() => {
		if (active && !invalidId) markConversationRead(active);
	}, [
		active,
		invalidId,
		markConversationRead
	]);
	const conv = active ? conversations.find((c) => c.id === active) : void 0;
	const filteredConversations = (0, import_react.useMemo)(() => {
		let list = conversations;
		if (filter === "unread" && user) list = list.filter((c) => isConversationUnread(c, user.id, messages));
		else if (filter !== "all") list = list.filter((c) => c.context === filter);
		if (query.trim()) {
			const q = query.toLowerCase();
			list = list.filter((c) => {
				const other = users.find((u) => c.participantIds.includes(u.id) && u.id !== user?.id);
				return c.title.toLowerCase().includes(q) || (other?.displayName.toLowerCase().includes(q) ?? false) || c.id.toLowerCase().includes(q);
			});
		}
		return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
	}, [
		conversations,
		query,
		users,
		user,
		filter,
		messages
	]);
	const thread = (0, import_react.useMemo)(() => messages.filter((m) => m.conversationId === active).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [messages, active]);
	const other = (0, import_react.useMemo)(() => {
		if (!conv || !user) return null;
		return users.find((u) => conv.participantIds.includes(u.id) && u.id !== user.id) ?? null;
	}, [
		conv,
		users,
		user
	]);
	const property = conv?.propertyId ? properties.find((p) => p.id === conv.propertyId) : void 0;
	const inspection = conv?.inspectionId ? inspections.find((i) => i.id === conv.inspectionId) : void 0;
	const roommateListing = conv?.roommateListingId ? roommateListings.find((l) => l.id === conv.roommateListingId) : void 0;
	const roommateConnection = conv?.roommateListingId && user ? roommateConnections.find((c) => c.listingId === conv.roommateListingId && c.paid && (c.seekerId === user.id || c.creatorId === user.id)) : void 0;
	const roommateChatAvailable = !user || !conv || conv.context !== "roommate" ? true : canAccessRoommateChat(roommateConnection);
	const inspectionChatLocked = conv?.context === "inspection" && inspection && !inspection.chatUnlocked;
	const canCompose = Boolean(conv) && !conv?.restricted && roommateChatAvailable && !inspectionChatLocked;
	(0, import_react.useEffect)(() => {
		bottomRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [thread.length, active]);
	(0, import_react.useEffect)(() => {
		return () => {
			pendingFiles.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
			if (voicePreview?.url) URL.revokeObjectURL(voicePreview.url);
			stopRecordingInternal();
		};
	}, []);
	if (!user) return null;
	if (!conversations.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "No conversations yet",
		body: "Open a property and start an inquiry, or connect on a roommate post after paying the connection fee."
	});
	if (invalidId && urlId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		title: "Conversation not found",
		body: "This link doesn’t match a chat you can access.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			onClick: () => {
				setInvalidId(false);
				setActiveConversation(conversations[0]?.id, { mobile: false });
			},
			children: "Back to inbox"
		})
	});
	const chatDeepLink = (cid) => `${messagesBase}?c=${cid}`;
	const commitSend = async () => {
		if (!active || !canCompose || sending) return;
		const hasText = Boolean(draft.trim());
		const hasFiles = pendingFiles.length > 0;
		if (!hasText && !hasFiles && !Boolean(voicePreview)) return;
		setSending(true);
		try {
			const result = await sendMessage(active, draft, {
				attachments: hasFiles ? pendingFiles : void 0,
				voiceUrl: voicePreview?.url,
				voiceDurationSec: voicePreview?.duration
			});
			if (!result.blocked) {
				setDraft("");
				setPendingFiles([]);
				setVoicePreview(null);
				setSafetyWarning(null);
			} else if (result.warned) toast.error(result.warned);
		} finally {
			setSending(false);
		}
	};
	const handleSend = (e) => {
		e?.preventDefault();
		if (!active || !canCompose || sending) return;
		const hasText = Boolean(draft.trim());
		const hasFiles = pendingFiles.length > 0;
		if (!hasText && !hasFiles && !Boolean(voicePreview)) return;
		if (hasText && (user.role === "student" || user.role === "seeker")) {
			const analysis = analyzeMessageSafety(draft);
			if (analysis.requiresWarning) {
				setSafetyWarning(analysis);
				return;
			}
		}
		commitSend();
	};
	const onPickFiles = (files) => {
		if (!files?.length) return;
		setFileError(null);
		const next = [];
		Array.from(files).forEach((file) => {
			const check = isAllowedFile(file);
			if (!check.ok) {
				setFileError(check.error);
				return;
			}
			const url = URL.createObjectURL(file);
			next.push({
				id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
				name: file.name,
				mimeType: file.type || "application/octet-stream",
				size: file.size,
				previewUrl: url,
				kind: attachmentKind(file.type, file.name)
			});
		});
		if (next.length) setPendingFiles((p) => [...p, ...next]);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};
	const removePending = (id) => {
		setPendingFiles((prev) => {
			const target = prev.find((a) => a.id === id);
			if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
			return prev.filter((a) => a.id !== id);
		});
	};
	const startRecording = async () => {
		setVoiceError(null);
		if (!canCompose) return;
		if (typeof MediaRecorder === "undefined") {
			setVoiceError("Voice notes aren’t supported in this browser.");
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			const mr = new MediaRecorder(stream);
			chunksRef.current = [];
			mr.ondataavailable = (ev) => {
				if (ev.data.size) chunksRef.current.push(ev.data);
			};
			mr.onstop = () => {
				stream.getTracks().forEach((t) => t.stop());
				const blob = new Blob(chunksRef.current, { type: mr.mimeType || "audio/webm" });
				const url = URL.createObjectURL(blob);
				const duration = Math.max(1, Math.round((Date.now() - recordStartRef.current) / 1e3));
				setVoicePreview({
					url,
					duration
				});
				setRecording(false);
				if (recordTimerRef.current) {
					window.clearInterval(recordTimerRef.current);
					recordTimerRef.current = null;
				}
			};
			mediaRecorderRef.current = mr;
			recordStartRef.current = Date.now();
			setRecordSecs(0);
			recordTimerRef.current = window.setInterval(() => {
				setRecordSecs(Math.round((Date.now() - recordStartRef.current) / 1e3));
			}, 250);
			mr.start();
			setRecording(true);
		} catch {
			setVoiceError("Microphone permission denied or unavailable.");
		}
	};
	const stopRecording = () => {
		try {
			mediaRecorderRef.current?.stop();
		} catch {}
	};
	const cancelVoice = () => {
		stopRecordingInternal();
		if (voicePreview?.url) URL.revokeObjectURL(voicePreview.url);
		setVoicePreview(null);
		setRecordSecs(0);
	};
	const canSend = canCompose && !sending && (Boolean(draft.trim()) || pendingFiles.length > 0 || Boolean(voicePreview));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex overflow-hidden rounded-2xl border border-border bg-card", "-mx-4 -mt-2 h-[calc(100dvh-4.5rem)] min-h-[24rem] sm:-mx-0 sm:mt-0", "lg:h-[calc(100dvh-5.5rem)]"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: cn("flex w-full flex-col border-r border-border md:w-[17.5rem] md:shrink-0 lg:w-72", mobileChat ? "hidden md:flex" : "flex"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0 space-y-2 border-b border-border px-3 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-sm font-semibold tracking-tight",
								children: "Inbox"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-muted-foreground",
								children: conversations.length
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: query,
								onChange: (e) => setQuery(e.target.value),
								placeholder: "Search…",
								className: "h-8 border-0 bg-secondary/70 pl-8 text-sm shadow-none focus-visible:ring-1"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1",
							children: [
								"all",
								"unread",
								"rental",
								"inspection",
								"roommate"
							].map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFilter(f),
								className: cn("rounded-md px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide", filter === f ? "bg-foreground text-background" : "bg-secondary text-muted-foreground hover:text-foreground"),
								children: f === "rental" ? "Rentals" : f === "inspection" ? "Inspections" : f === "roommate" ? "Roommates" : f
							}, f))
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollArea, {
					className: "min-h-0 flex-1",
					children: filteredConversations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-4 py-8 text-center text-sm text-muted-foreground",
						children: "No matches"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: filteredConversations.map((c) => {
						const o = users.find((u) => c.participantIds.includes(u.id) && u.id !== user.id);
						const last = messages.filter((m) => m.conversationId === c.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
						const isActive = c.id === active;
						const unread = isConversationUnread(c, user.id, messages);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-conversation-id": c.id,
							onClick: () => setActiveConversation(c.id, { mobile: true }),
							className: cn("flex w-full gap-2.5 border-b border-border/60 px-3 py-2.5 text-left transition-colors", isActive ? "bg-secondary" : "hover:bg-secondary/40"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: o?.avatar,
									alt: "",
									className: "size-9 rounded-full object-cover"
								}), unread ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary ring-2 ring-card" }) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: cn("truncate text-[13px]", unread ? "font-semibold" : "font-medium"),
											children: o?.displayName ?? "User"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "shrink-0 text-[10px] text-muted-foreground",
											children: relativeTime(c.updatedAt)
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-[10px] text-muted-foreground",
										children: contextLabel(c.context)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: cn("mt-0.5 line-clamp-1 text-xs", unread ? "text-foreground" : "text-muted-foreground"),
										children: last ? `${last.senderId === user.id ? "You: " : ""}${last.body}` : c.title
									})
								]
							})]
						}) }, c.id);
					}) })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: cn("flex min-h-0 min-w-0 flex-1 flex-col", !mobileChat ? "hidden md:flex" : "flex"),
				children: conv && other ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex shrink-0 items-center gap-2 border-b border-border px-3 py-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "flex size-8 items-center justify-center rounded-lg hover:bg-secondary md:hidden",
								onClick: () => {
									setMobileChat(false);
									navigate({
										to: pathname.split("?")[0] || messagesBase,
										search: {}
									});
								},
								"aria-label": "Back to inbox",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-5" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/people/$id",
								params: { id: other.id },
								search: { from: chatDeepLink(conv.id) },
								className: "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-0.5 hover:bg-secondary/50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: other.avatar,
									alt: "",
									className: "size-9 shrink-0 rounded-full object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm font-semibold",
										children: other.displayName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "truncate text-[11px] text-muted-foreground",
										children: [contextLabel(conv.context), other.role ? ` · ${other.role}` : ""]
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "flex size-9 shrink-0 items-center justify-center rounded-lg hover:bg-secondary lg:hidden",
								onClick: () => setDetailsOpen(true),
								"aria-label": "Conversation details",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { className: "size-4" })
							})
						]
					}),
					conv.context === "rental" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "shrink-0 border-b border-border bg-secondary/40 px-3 py-1.5 text-[11px] text-muted-foreground",
						children: "Keep rental payments on Fanecto (5% platform fee)."
					}) : null,
					conv.context === "inspection" && inspection && !inspection.paidAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "shrink-0 border-b border-border bg-secondary/40 px-3 py-1.5 text-[11px] text-muted-foreground",
						children: "Keep negotiating and paying through Fanecto so your inspection and payment stay protected."
					}) : null,
					conv.restricted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 border-b border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "size-3.5 shrink-0" }), "This conversation is restricted."]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollArea, {
						className: "min-h-0 flex-1 px-3 py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto flex max-w-2xl flex-col gap-1.5",
							children: [thread.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-12 text-center text-sm text-muted-foreground",
								children: "No messages yet. Say hello."
							}) : thread.map((m, i) => {
								const mine = m.senderId === user.id;
								const prev = thread[i - 1];
								const showTime = !prev || new Date(m.createdAt).getTime() - new Date(prev.createdAt).getTime() > 3e5;
								if (m.kind === "system") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-center py-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-secondary/80 px-3 py-1 text-[11px] text-muted-foreground",
										children: m.body
									})
								}, m.id);
								if (m.kind === "quote" && m.quoteId) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: cn("flex flex-col", mine ? "items-end" : "items-start"),
									children: [showTime ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mb-1 mt-2 text-[10px] text-muted-foreground",
										children: formatDateTime(m.createdAt)
									}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionQuoteCard, {
										quoteId: m.quoteId,
										mine
									})]
								}, m.id);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: cn("flex flex-col", mine ? "items-end" : "items-start"),
									children: [
										showTime ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mb-1 mt-2 text-[10px] text-muted-foreground",
											children: formatDateTime(m.createdAt)
										}) : null,
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: cn("max-w-[min(85%,24rem)] space-y-2 rounded-2xl px-3 py-2 text-sm leading-relaxed", mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-secondary text-foreground", m.flagged && "ring-1 ring-destructive/40"),
											children: [
												m.voiceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceBubble, {
													url: m.voiceUrl,
													duration: m.voiceDurationSec ?? 0,
													mine
												}) : null,
												m.attachments?.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AttachmentBubble, {
													attachment: a,
													mine
												}, a.id)),
												m.body && m.body !== "Voice note" && m.body !== "Attachment" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: m.body }) : null
											]
										}),
										m.warning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 max-w-[min(85%,24rem)] text-[10px] text-destructive",
											children: m.warning
										}) : null
									]
								}, m.id);
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: bottomRef })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "shrink-0 border-t border-border bg-card px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]",
						children: [
							conv?.context === "inspection" && user.role === "inspector" && inspection && inspection.inspectorId === user.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mb-2 hidden md:block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComposerPaymentRequestButton, { inspectionId: inspection.id })
							}) : null,
							!canCompose ? inspectionChatLocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockedChatBanner, {
								role: user.role === "inspector" ? "inspector" : "student",
								hasQuote: Boolean(inspection && (inspection.fee > 0 || inspection.status !== "requested")),
								className: "mb-2"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs text-muted-foreground",
								children: conv.restricted ? "Messaging unavailable." : "Chat locked for this roommate request."
							}) : null,
							pendingFiles.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mb-2 flex flex-wrap gap-2",
								children: pendingFiles.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex max-w-full items-center gap-2 rounded-lg border border-border bg-secondary/50 px-2 py-1 text-xs",
									children: [
										a.kind === "image" && a.previewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: a.previewUrl,
											alt: "",
											className: "size-8 rounded object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4 shrink-0" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "min-w-0 truncate",
											children: [
												a.name,
												" · ",
												formatBytes(a.size)
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "shrink-0 rounded p-0.5 hover:bg-secondary",
											onClick: () => removePending(a.id),
											"aria-label": "Remove attachment",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3.5" })
										})
									]
								}, a.id))
							}) : null,
							recording ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-2 flex items-center gap-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 animate-pulse rounded-full bg-destructive" }),
									"Recording ",
									recordSecs,
									"s",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										size: "sm",
										variant: "outline",
										onClick: stopRecording,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "mr-1 size-3" }), " Stop"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "sm",
										variant: "ghost",
										onClick: cancelVoice,
										children: "Cancel"
									})
								]
							}) : null,
							voicePreview && !recording ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-2 flex items-center gap-2 rounded-lg border border-border bg-secondary/40 px-2 py-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceBubble, {
									url: voicePreview.url,
									duration: voicePreview.duration,
									mine: true
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "sm",
									variant: "ghost",
									onClick: cancelVoice,
									children: "Discard"
								})]
							}) : null,
							fileError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 text-xs text-destructive",
								children: fileError
							}) : null,
							voiceError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-1 text-xs text-destructive",
								children: voiceError
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleSend,
								className: "flex items-end gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: fileInputRef,
										type: "file",
										className: "hidden",
										multiple: true,
										accept: "image/*,.pdf,.txt,.doc,.docx,audio/*",
										onChange: (e) => onPickFiles(e.target.files)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "icon",
										variant: "ghost",
										className: "size-10 shrink-0",
										disabled: !canCompose,
										onClick: () => fileInputRef.current?.click(),
										"aria-label": "Attach file",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "size-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										value: draft,
										onChange: (e) => setDraft(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter" && !e.shiftKey) {
												e.preventDefault();
												handleSend();
											}
										},
										rows: 1,
										placeholder: canCompose ? "Write a message…" : "Messaging unavailable",
										disabled: !canCompose || sending,
										className: "max-h-28 min-h-10 flex-1 resize-none rounded-xl border-0 bg-secondary/60 px-3 py-2.5 text-sm shadow-none outline-none focus-visible:ring-1 focus-visible:ring-ring"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "icon",
										variant: "ghost",
										className: "size-10 shrink-0",
										disabled: !canCompose || recording,
										onClick: () => recording ? stopRecording() : startRecording(),
										"aria-label": recording ? "Stop recording" : "Record voice note",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: cn("size-4", recording && "text-destructive") })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "submit",
										size: "icon",
										className: "size-10 shrink-0",
										disabled: !canSend,
										"aria-label": "Send",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" })
									})
								]
							})
						]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground",
					children: "Select a conversation"
				})
			}, active ?? "none"),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "hidden min-h-0 w-64 shrink-0 flex-col border-l border-border bg-secondary/20 lg:flex xl:w-72",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-border px-3 py-2.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
						children: "Details"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollArea, {
					className: "min-h-0 flex-1 p-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailsBody, {
						conv,
						other,
						property,
						inspection,
						roommateListing,
						roommateConnection,
						userId: user.id,
						userRole: user.role,
						chatDeepLink,
						acceptRoommate,
						declineRoommate
					})
				})]
			}, `details-${active ?? "none"}`),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: Boolean(safetyWarning),
				onOpenChange: (o) => !o && setSafetyWarning(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: safetyWarning?.title ?? "Please review" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "text-sm leading-relaxed text-muted-foreground",
							children: safetyWarning?.reason
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "This safety check runs in your browser. It is not a guarantee against scams and is not enforced server-side."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
							className: "gap-2 sm:gap-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								onClick: () => setSafetyWarning(null),
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								onClick: () => {
									setSafetyWarning(null);
								},
								children: "Edit message"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: detailsOpen,
				onOpenChange: setDetailsOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					side: "bottom",
					className: "max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, {
						className: "text-left",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Details" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DetailsBody, {
							conv,
							other,
							property,
							inspection,
							roommateListing,
							roommateConnection,
							userId: user.id,
							userRole: user.role,
							chatDeepLink,
							acceptRoommate,
							declineRoommate,
							onNavigate: () => setDetailsOpen(false)
						})
					})]
				})
			})
		]
	});
}
function InspectionTimeline({ inspectionId }) {
	const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
	const latest = useFanecto((s) => s.inspectionQuotes.filter((q) => q.inspectionId === inspectionId).sort((a, b) => (b.version ?? 1) - (a.version ?? 1)))[0];
	if (!inspection) return null;
	const steps = [
		{
			label: "Request",
			done: true,
			detail: latest ? `v${latest.version ?? 1} · ${latest.status.replace(/_/g, " ")}` : "Inquiry open"
		},
		{
			label: "Payment",
			done: Boolean(inspection.paidAt),
			detail: inspection.paidAt ? "Captured" : latest?.status === "accepted" ? "Due" : "—"
		},
		{
			label: "Access",
			done: inspection.propertyAuthorizationStatus === "approved",
			detail: (inspection.propertyAuthorizationStatus ?? "not_required").replace(/_/g, " ")
		},
		{
			label: "Visit / Report",
			done: inspection.reportStatus === "ready",
			detail: (inspection.reportStatus ?? "not submitted").replace(/_/g, " ")
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2 rounded-xl border border-border bg-card p-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
				children: "Inspection status"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-2",
				children: steps.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start gap-2 text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: s.done ? "mt-0.5 size-2 shrink-0 rounded-full bg-primary" : "mt-0.5 size-2 shrink-0 rounded-full bg-border" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: s.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-muted-foreground",
						children: [" · ", s.detail]
					})] })]
				}, s.label))
			}),
			latest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-muted-foreground",
				children: "Latest payment request is in the chat thread."
			}) : null
		]
	});
}
function useIsNarrow(breakpoint = 640) {
	const [narrow, setNarrow] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const mq = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
		const apply = () => setNarrow(mq.matches);
		apply();
		mq.addEventListener("change", apply);
		return () => mq.removeEventListener("change", apply);
	}, [breakpoint]);
	return narrow;
}
function ComposerPaymentRequestButton({ inspectionId }) {
	const createInspectionQuote = useFanecto((s) => s.createInspectionQuote);
	const conv = useFanecto((s) => s.conversations.find((cv) => cv.inspectionId === inspectionId));
	const inspection = useFanecto((s) => s.inspections.find((i) => i.id === inspectionId));
	const pending = useFanecto((s) => s.inspectionQuotes.filter((q) => q.inspectionId === inspectionId)).some((q) => ["awaiting_student", "accepted"].includes(q.status));
	const [open, setOpen] = (0, import_react.useState)(false);
	const [qFee, setQFee] = (0, import_react.useState)("");
	const [qTransport, setQTransport] = (0, import_react.useState)("0");
	const [qWhen, setQWhen] = (0, import_react.useState)("");
	const [qNote, setQNote] = (0, import_react.useState)("");
	const isMobile = useIsNarrow(640);
	if (!inspection) return null;
	async function submit() {
		if (!qWhen) {
			toast.error("Choose appointment date and time");
			return;
		}
		const fee = Number(qFee);
		if (!Number.isFinite(fee) || !Number.isInteger(fee) || fee <= 0) {
			toast.error("Enter a valid inspection fee in naira.");
			return;
		}
		const me = useFanecto.getState().currentUser();
		if (me && typeof me.feeRangeMin === "number" && typeof me.feeRangeMax === "number" && (fee < me.feeRangeMin || fee > me.feeRangeMax)) {
			if (!window.confirm(`This amount is outside your published typical range (₦${me.feeRangeMin.toLocaleString("en-NG")}–₦${me.feeRangeMax.toLocaleString("en-NG")}). Send anyway?`)) return;
		}
		const r = await createInspectionQuote({
			inspectionId,
			conversationId: conv?.id,
			scheduledAt: new Date(qWhen).toISOString(),
			inspectionFee: fee,
			transportFee: Number(qTransport) || 0,
			note: qNote || void 0
		});
		if (!r.ok) toast.error(r.error ?? "Could not send the payment request.");
		else {
			toast.success("Payment request sent. The student will see it under Payments.");
			setOpen(false);
		}
	}
	const formFields = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Appointment"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "datetime-local",
					value: qWhen,
					onChange: (e) => setQWhen(e.target.value),
					className: "min-h-11 w-full"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Inspection fee (₦)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					inputMode: "numeric",
					value: qFee,
					onChange: (e) => setQFee(e.target.value.replace(/\D/g, "")),
					className: "min-h-11 w-full"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Transport (₦, optional)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					inputMode: "numeric",
					value: qTransport,
					onChange: (e) => setQTransport(e.target.value.replace(/\D/g, "")),
					className: "min-h-11 w-full"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Note to student"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: qNote,
					onChange: (e) => setQNote(e.target.value),
					maxLength: 200,
					className: "min-h-11 w-full"
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		size: "sm",
		variant: "outline",
		className: "min-h-11 w-full justify-start gap-2",
		onClick: () => setOpen(true),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-primary",
			children: "₦"
		}), pending ? "Send revised request" : "Payment request"]
	}), isMobile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "bottom",
			className: "max-h-[92dvh] overflow-y-auto rounded-t-2xl px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, {
					className: "text-left",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: pending ? "Revised payment request" : "Payment request" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: pending ? "This replaces your current request. The student must accept the new terms before paying." : "Student pays only after accepting. Totals use Fanecto's 20/80 helper. Transport split is provisional."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: formFields
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 flex flex-col gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "min-h-11 w-full",
						onClick: submit,
						children: "Send payment request"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "min-h-11 w-full",
						variant: "outline",
						onClick: () => setOpen(false),
						children: "Cancel"
					})]
				})
			]
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: setOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[90vh] max-w-md overflow-y-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: pending ? "Revised payment request" : "Payment request" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: pending ? "This replaces your current request. The student must accept the new terms before paying." : "Student pays only after accepting. Totals use Fanecto's 20/80 helper. Transport split is provisional." })] }),
				formFields,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setOpen(false),
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: submit,
					children: "Send payment request"
				})] })
			]
		})
	})] });
}
function DetailsBody({ conv, other, property, inspection, roommateListing, roommateConnection, userId, userRole, chatDeepLink, acceptRoommate, declineRoommate, onNavigate }) {
	if (!conv) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted-foreground",
		children: "Select a conversation"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			other ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/people/$id",
				params: { id: other.id },
				search: { from: chatDeepLink(conv.id) },
				onClick: onNavigate,
				className: "flex items-center gap-2.5 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-secondary/40",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: other.avatar,
					alt: "",
					className: "size-10 rounded-full object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-medium",
							children: other.displayName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs capitalize text-muted-foreground",
							children: other.role
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-primary",
							children: "View profile"
						})
					]
				})]
			}) : null,
			conv.context === "rental" && property ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-xl border border-border bg-card",
				children: [property.images[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: property.images[0],
					alt: "",
					className: "aspect-[16/10] w-full object-cover"
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium leading-snug",
							children: property.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								property.area,
								", ",
								property.city
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm tabular-nums",
							children: [formatNaira(property.annualRent), "/yr"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							className: "mt-2 w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/properties/$id",
								params: { id: property.id },
								onClick: onNavigate,
								children: "View property"
							})
						})
					]
				})]
			}) : null,
			conv.context === "inspection" && inspection ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 rounded-xl border border-border bg-card p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm font-medium",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClipboardCheck, { className: "size-4 text-primary" }), "Inspection"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs capitalize text-muted-foreground",
						children: ["Status: ", inspection.status.replace(/_/g, " ")]
					}),
					inspection.scheduledAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: formatDateTime(inspection.scheduledAt)
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs tabular-nums text-muted-foreground",
						children: [
							"Fee ",
							formatNaira(inspection.fee),
							inspection.paidAt ? " · Paid" : " · Awaiting payment"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(InspectionTimeline, { inspectionId: inspection.id }),
					property ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						className: "w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties/$id",
							params: { id: property.id },
							onClick: onNavigate,
							children: "View property"
						})
					}) : null,
					userRole === "inspector" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						className: "w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inspector/inspections/$id",
							params: { id: inspection.id },
							onClick: onNavigate,
							children: "Open inspection"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "sm",
						variant: "outline",
						className: "w-full",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/inspections",
							search: { id: inspection.id },
							onClick: onNavigate,
							children: "Open inspection"
						})
					})
				]
			}) : null,
			conv.context === "roommate" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2 rounded-xl border border-border bg-card p-3",
				children: [
					roommateListing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						roommateListing.images?.[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: roommateListing.images[0],
							alt: "",
							className: "aspect-[16/10] w-full rounded-lg object-cover"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium leading-snug",
							children: roommateListing.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: roommateListing.location
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							variant: "outline",
							className: "w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/roommates/$id",
								params: { id: roommateListing.id },
								onClick: onNavigate,
								children: "View listing"
							})
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "No linked roommate listing."
					}),
					roommateConnection ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs capitalize text-muted-foreground",
						children: [
							"Request: ",
							roommateConnection.status,
							roommateConnection.paid ? " · fee paid" : ""
						]
					}) : null,
					roommateConnection?.status === "pending" && roommateConnection.creatorId === userId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							className: "flex-1",
							onClick: async () => {
								const r = await acceptRoommate(roommateConnection.id);
								if (!r.ok) toast.error(r.error ?? "Could not accept");
							},
							children: "Accept"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							className: "flex-1",
							onClick: async () => {
								const r = await declineRoommate(roommateConnection.id);
								if (!r.ok) toast.error(r.error ?? "Could not decline");
							},
							children: "Decline"
						})]
					}) : null
				]
			}) : null,
			conv.context === "rental" && !property ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No property linked to this conversation."
			}) : null,
			conv.context === "inspection" && !inspection ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No inspection linked."
			}) : null
		]
	});
}
function AttachmentBubble({ attachment, mine }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("flex items-center gap-2 text-xs", mine ? "text-primary-foreground/90" : ""),
		children: attachment.kind === "image" && attachment.previewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: attachment.previewUrl,
			alt: attachment.name,
			className: "max-h-40 max-w-full rounded-lg object-cover"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			attachment.kind === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "size-4 shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "size-4 shrink-0" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "truncate",
				children: [
					attachment.name,
					" · ",
					formatBytes(attachment.size)
				]
			}),
			attachment.previewUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: attachment.previewUrl,
				download: attachment.name,
				className: "underline opacity-80",
				onClick: (e) => e.stopPropagation(),
				children: "Open"
			}) : null
		] })
	});
}
function VoiceBubble({ url, duration, mine }) {
	const audioRef = (0, import_react.useRef)(null);
	const [playing, setPlaying] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-w-[10rem] items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: cn("flex size-8 items-center justify-center rounded-full", mine ? "bg-primary-foreground/20" : "bg-background/80"),
				onClick: () => {
					const a = audioRef.current;
					if (!a) return;
					if (a.paused) {
						a.play();
						setPlaying(true);
					} else {
						a.pause();
						setPlaying(false);
					}
				},
				"aria-label": playing ? "Pause" : "Play",
				children: playing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs tabular-nums opacity-80",
				children: [duration, "s"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("audio", {
				ref: audioRef,
				src: url,
				preload: "metadata",
				onEnded: () => setPlaying(false),
				className: "hidden"
			})
		]
	});
}
//#endregion
export { Inbox as t };
