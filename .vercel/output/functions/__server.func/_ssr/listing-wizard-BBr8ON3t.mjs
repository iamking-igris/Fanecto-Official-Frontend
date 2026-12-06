import { i as __toESM } from "../_runtime.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { L as useCurrentFanectoUser, R as useFanecto, o as PROPERTY_TYPES, t as AMENITIES } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Checkbox } from "./checkbox-BxvA-7F0.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-tmMPJhlR.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { n as ProgressIndicator, t as Progress$1 } from "../_libs/radix-ui__react-progress.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/listing-wizard-BBr8ON3t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Progress = import_react.forwardRef(({ className, value, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress$1, {
	ref,
	className: cn("relative h-2 w-full overflow-hidden rounded-full bg-secondary", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProgressIndicator, {
		className: "h-full w-full flex-1 bg-primary transition-transform",
		style: { transform: `translateX(-${100 - (value ?? 0)}%)` }
	})
}));
Progress.displayName = Progress$1.displayName;
var STEPS = [
	"Basics",
	"Location",
	"Pricing & units",
	"Details",
	"Photos",
	"Review"
];
var SAMPLE_IMAGES = [
	"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=80",
	"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80",
	"https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80",
	"https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80",
	"https://images.unsplash.com/photo-1484154216822-a623b0b3d1b2?auto=format&fit=crop&w=1600&q=80"
];
function ListingWizard({ mode }) {
	const user = useCurrentFanectoUser();
	const publishListing = useFanecto((s) => s.publishListing);
	const saveListingDraft = useFanecto((s) => s.saveListingDraft);
	const landlords = useFanecto((s) => s.users.filter((u) => u.role === "landlord"));
	const navigate = useNavigate();
	const [step, setStep] = (0, import_react.useState)(0);
	const [landlordId, setLandlordId] = (0, import_react.useState)(landlords[0]?.id ?? "");
	const [title, setTitle] = (0, import_react.useState)("");
	const [type, setType] = (0, import_react.useState)("self-contain");
	const [city, setCity] = (0, import_react.useState)("Lagos");
	const [area, setArea] = (0, import_react.useState)("Yaba");
	const [addressHint, setAddressHint] = (0, import_react.useState)("");
	const [latitude, setLatitude] = (0, import_react.useState)("");
	const [longitude, setLongitude] = (0, import_react.useState)("");
	const [annualRent, setAnnualRent] = (0, import_react.useState)("800000");
	const [estateCharge, setEstateCharge] = (0, import_react.useState)("0");
	const [totalUnits, setTotalUnits] = (0, import_react.useState)("1");
	const [availableUnits, setAvailableUnits] = (0, import_react.useState)("1");
	const [bedrooms, setBedrooms] = (0, import_react.useState)("1");
	const [bathrooms, setBathrooms] = (0, import_react.useState)("1");
	const [description, setDescription] = (0, import_react.useState)("");
	const [amenities, setAmenities] = (0, import_react.useState)(["Prepaid meter"]);
	const [images, setImages] = (0, import_react.useState)(SAMPLE_IMAGES.slice(0, 4));
	const [videoUrl, setVideoUrl] = (0, import_react.useState)("");
	const [newImageUrl, setNewImageUrl] = (0, import_react.useState)("");
	if (mode === "agent" && user?.verificationStatus !== "verified") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		kicker: "Gated",
		title: "Verification required",
		description: "Only verified agents can publish eligible listings. Complete verification first."
	});
	const total = Math.max(1, Number(totalUnits) || 1);
	const available = Math.min(total, Math.max(0, Number(availableUnits) || 0));
	const occupied = total - available;
	const payload = {
		title: title || "Untitled listing",
		type,
		bedrooms: Number(bedrooms) || 1,
		bathrooms: Number(bathrooms) || 1,
		toilets: Number(bathrooms) || 1,
		city,
		area,
		state: city === "Abuja" ? "FCT" : city,
		addressHint: addressHint || area,
		latitude: latitude ? Number(latitude) : void 0,
		longitude: longitude ? Number(longitude) : void 0,
		annualRent: Number(annualRent) || 0,
		serviceCharge: Number(estateCharge) || void 0,
		totalUnits: total,
		availableUnits: available,
		availableFrom: "2026-11-01",
		landlordId: mode === "landlord" ? user?.id ?? "" : landlordId,
		agentId: mode === "agent" ? user?.id : void 0,
		description: description || "Details to be confirmed at inspection.",
		amenities,
		images: images.length >= 4 ? images : SAMPLE_IMAGES.slice(0, 4),
		videoUrl: videoUrl || void 0,
		furnished: "unfurnished"
	};
	const canContinueFromPhotos = images.length >= 4;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: STEPS[step],
				title: mode === "agent" ? "New authorised listing" : "List a property",
				description: `Step ${step + 1} of ${STEPS.length}. Homes first — complete the facts a seeker needs before photos.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Progress, {
				value: (step + 1) / STEPS.length * 100,
				className: "mt-4"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4",
				children: [
					step === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						mode === "agent" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Landlord who authorised this listing" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: landlordId,
							onValueChange: setLandlordId,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "mt-1.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: landlords.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: l.id,
								children: l.displayName
							}, l.id)) })]
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Title" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value: title,
							onChange: (e) => setTitle(e.target.value),
							placeholder: "e.g. Bright self-contain near UNILAG gate"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Type" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: type,
							onValueChange: (v) => setType(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								className: "mt-1.5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: PROPERTY_TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: t.value,
								children: t.label
							}, t.value)) })]
						})] })
					] }),
					step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "City" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value: city,
							onChange: (e) => setCity(e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Area" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value: area,
							onChange: (e) => setArea(e.target.value)
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Location hint" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value: addressHint,
							onChange: (e) => setAddressHint(e.target.value),
							placeholder: "Near campus gate / estate name"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Latitude (public pin)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								inputMode: "decimal",
								value: latitude,
								onChange: (e) => setLatitude(e.target.value),
								placeholder: "6.5145"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Longitude (public pin)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								inputMode: "decimal",
								value: longitude,
								onChange: (e) => setLongitude(e.target.value),
								placeholder: "3.3865"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: "The exact pin is public on the listing. Students and inspectors use it for location and transport quotes."
						})
					] }),
					step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Annual rent (₦)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: annualRent,
								onChange: (e) => setAnnualRent(e.target.value),
								inputMode: "numeric"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-xs text-muted-foreground",
								children: "Show annual rent only. Fanecto's 5% platform fee is applied at rental checkout — not here."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Estate / service charge (₦, optional)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: estateCharge,
								onChange: (e) => setEstateCharge(e.target.value),
								inputMode: "numeric"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-xs text-muted-foreground",
								children: "Landlord or estate charge only. This is not a Fanecto fee."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Total units" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: totalUnits,
								onChange: (e) => {
									setTotalUnits(e.target.value);
									const t = Math.max(1, Number(e.target.value) || 1);
									if (Number(availableUnits) > t) setAvailableUnits(String(t));
								},
								inputMode: "numeric"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Available units" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: availableUnits,
								onChange: (e) => setAvailableUnits(e.target.value),
								inputMode: "numeric"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								"Occupied units (calculated): ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-foreground",
									children: occupied
								}),
								". You can update availability later; units may be rented outside Fanecto."
							]
						})
					] }),
					step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bedrooms" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: bedrooms,
								onChange: (e) => setBedrooms(e.target.value)
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Bathrooms" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-1.5",
								value: bathrooms,
								onChange: (e) => setBathrooms(e.target.value)
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Description" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							className: "mt-1.5",
							value: description,
							onChange: (e) => setDescription(e.target.value),
							rows: 4,
							placeholder: "Honest description of the unit, utilities, and neighbourhood."
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-medium",
							children: "Amenities"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 grid grid-cols-2 gap-2",
							children: AMENITIES.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									checked: amenities.includes(a),
									onCheckedChange: (c) => setAmenities((prev) => c ? [...prev, a] : prev.filter((x) => x !== a))
								}), a]
							}, a))
						})] })
					] }),
					step === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Photos (minimum 4)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: "At least 4 clear photos of the actual unit. Maximum 1 short video optional."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3",
								children: images.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src,
										alt: "",
										className: "media h-28 w-full rounded-lg object-cover"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "absolute right-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-xs text-white",
										onClick: () => setImages((prev) => prev.filter((_, idx) => idx !== i)),
										children: "Remove"
									})]
								}, src + i))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: newImageUrl,
									onChange: (e) => setNewImageUrl(e.target.value),
									placeholder: "Paste image URL",
									className: "flex-1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "outline",
									onClick: () => {
										if (newImageUrl.trim()) {
											setImages((prev) => [...prev, newImageUrl.trim()]);
											setNewImageUrl("");
										}
									},
									children: "Add"
								})]
							}),
							images.length < 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-destructive",
								children: [
									"Add at least ",
									4 - images.length,
									" more photo(s)."
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Video URL (optional, max 1)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "mt-1.5",
							value: videoUrl,
							onChange: (e) => setVideoUrl(e.target.value),
							placeholder: "Optional short tour video URL"
						})] })]
					}),
					step === 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-xl bg-secondary p-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-base",
								children: payload.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								payload.area,
								", ",
								payload.city,
								" · ₦",
								payload.annualRent.toLocaleString("en-NG"),
								" / year"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								"Units: ",
								available,
								" available of ",
								total,
								" total (",
								occupied,
								" occupied)"
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
								images.length,
								" photos",
								videoUrl ? " · 1 video" : ""
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-muted-foreground",
								children: "Publishing does not mean Fanecto verified legal ownership. Inspection is a separate flow. Fanecto's 5% platform fee appears only at rental checkout."
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap gap-2",
				children: [
					step > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setStep((s) => s - 1),
						children: "Back"
					}) : null,
					step < STEPS.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						disabled: step === 4 && !canContinueFromPhotos,
						onClick: () => setStep((s) => s + 1),
						children: "Continue"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => {
							if (images.length < 4) {
								toast.error("At least 4 photos are required.");
								return;
							}
							const res = publishListing(payload);
							if (!res.ok) toast.error(res.error);
							else {
								toast.success("Listing published to the marketplace.");
								navigate({ to: mode === "agent" ? "/agent/properties" : "/landlord/properties" });
							}
						},
						children: "Publish"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						onClick: () => {
							saveListingDraft(payload);
							toast.message("Draft saved on this device.");
						},
						children: "Save draft"
					})
				]
			})
		]
	});
}
//#endregion
export { ListingWizard as t };
