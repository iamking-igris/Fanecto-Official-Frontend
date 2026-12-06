import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, a as ROLE_LABEL, f as formatDate, m as formatNaira } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { t as Stars } from "./stars-CgoZnYLB.mjs";
import { t as FanectoVerifiedBadge } from "./badges-BR2sVah-.mjs";
import { a as validateFeeRange, n as formatFeeRange } from "./inspector-onboarding-CsjMnmJl.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { a as VerificationPill } from "./status-pill-VplHerQ-.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-panel-C6_aIKOr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProfilePanel() {
	const user = useCurrentFanectoUser();
	const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
	const uploadAvatar = useFanecto((s) => s.uploadAvatar);
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [firstName, setFirstName] = (0, import_react.useState)("");
	const [lastName, setLastName] = (0, import_react.useState)("");
	const [bio, setBio] = (0, import_react.useState)("");
	const [school, setSchool] = (0, import_react.useState)("");
	const [campus, setCampus] = (0, import_react.useState)("");
	const [area, setArea] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!user) return;
		setFirstName(user.firstName);
		setLastName(user.lastName);
		setBio(user.bio);
		setSchool(user.school ?? "");
		setCampus(user.campus ?? "");
		setArea(user.area);
		setCity(user.city);
	}, [user?.id]);
	if (!user) return null;
	function startEdit() {
		if (!user) return;
		setFirstName(user.firstName);
		setLastName(user.lastName);
		setBio(user.bio);
		setSchool(user.school ?? "");
		setCampus(user.campus ?? "");
		setArea(user.area);
		setCity(user.city);
		setEditing(true);
	}
	function cancelEdit() {
		setEditing(false);
	}
	async function saveEdit() {
		if (!firstName.trim() || !lastName.trim()) {
			toast.error("First and last name are required");
			return;
		}
		const res = await updateCurrentUser({
			firstName: firstName.trim(),
			lastName: lastName.trim(),
			bio: bio.trim(),
			school: school.trim() || void 0,
			campus: campus.trim() || void 0,
			area: area.trim(),
			city: city.trim()
		});
		if (!res.ok) {
			toast.error(res.error ?? "Could not save your profile.");
			return;
		}
		setEditing(false);
		if (res.unsupported?.length) toast.message(`Name saved. Not saved to the server (no backend field yet): ${res.unsupported.join(", ")}`);
		else toast.success("Profile updated");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: ROLE_LABEL[user.role],
				title: "Profile",
				description: "Your account summary. Identity documents stay private — National ID numbers are never shown here. Contact and security edits also live under Settings."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start gap-4 rounded-2xl border border-border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "relative size-16 shrink-0 cursor-pointer sm:size-20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: user.avatar,
								alt: "",
								className: "size-16 rounded-full object-cover ring-1 ring-border sm:size-20"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-x-0 bottom-0 rounded-b-full bg-charcoal/70 py-0.5 text-center text-[10px] font-medium text-white",
								children: "Edit"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: "image/*",
								className: "sr-only",
								"aria-label": "Change profile photo",
								onChange: (e) => {
									const file = e.target.files?.[0];
									e.target.value = "";
									if (!file) return;
									if (!file.type.startsWith("image/")) {
										toast.error("Choose an image");
										return;
									}
									if (file.size > 8e6) {
										toast.error("That image is too large");
										return;
									}
									const objectUrl = URL.createObjectURL(file);
									const img = new Image();
									img.onload = () => {
										const size = 256;
										const canvas = document.createElement("canvas");
										canvas.width = size;
										canvas.height = size;
										const ctx = canvas.getContext("2d");
										if (!ctx) {
											URL.revokeObjectURL(objectUrl);
											return;
										}
										const side = Math.min(img.width, img.height);
										ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
										URL.revokeObjectURL(objectUrl);
										canvas.toBlob(async (blob) => {
											if (!blob) {
												toast.error("Could not read that image");
												return;
											}
											const resized = new File([blob], "avatar.jpg", { type: "image/jpeg" });
											const res = await uploadAvatar(resized);
											if (res.ok) toast.success("Profile photo updated");
											else toast.error(res.error ?? "Photo upload failed.");
										}, "image/jpeg", .85);
									};
									img.onerror = () => {
										URL.revokeObjectURL(objectUrl);
										toast.error("Could not read that image");
									};
									img.src = objectUrl;
								}
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1 space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl font-medium tracking-tight",
								children: user.displayName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationPill, { status: user.verificationStatus }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, { user })]
							}),
							user.rating != null && user.reviewCount ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stars, {
								value: user.rating,
								count: user.reviewCount
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "No reviews yet"
							}),
							user.joinedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: ["Member since ", formatDate(user.joinedAt)]
							}) : null
						]
					}),
					!editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						onClick: startEdit,
						children: "Edit profile"
					}) : null
				]
			}),
			editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 rounded-2xl border border-border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Edit profile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "fn",
							children: "First name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "fn",
							className: "mt-1.5",
							value: firstName,
							onChange: (e) => setFirstName(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ln",
							children: "Last name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "ln",
							className: "mt-1.5",
							value: lastName,
							onChange: (e) => setLastName(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "bio",
						children: "About"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "bio",
						className: "mt-1.5 min-h-24",
						value: bio,
						onChange: (e) => setBio(e.target.value)
					})] }),
					(user.role === "student" || user.role === "seeker") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "school",
							children: "School"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "school",
							className: "mt-1.5",
							value: school,
							onChange: (e) => setSchool(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "campus",
							children: "Campus"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "campus",
							className: "mt-1.5",
							value: campus,
							onChange: (e) => setCampus(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "area",
							children: "Area"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "area",
							className: "mt-1.5",
							value: area,
							onChange: (e) => setArea(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "city",
							children: "City"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "city",
							className: "mt-1.5",
							value: city,
							onChange: (e) => setCity(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: saveEdit,
							children: "Save"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: cancelEdit,
							children: "Cancel"
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 text-sm",
				children: [
					user.bio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "leading-relaxed text-muted-foreground",
						children: user.bio
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
								label: "Email",
								value: user.email
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
								label: "Phone",
								value: user.phone
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
								label: "Location",
								value: `${user.area}, ${user.city}`
							}),
							user.school ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
								label: "School",
								value: `${user.school}${user.campus ? ` · ${user.campus}` : ""}`
							}) : null
						]
					}),
					user.serviceAreas?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide text-muted-foreground",
						children: "Service areas"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1",
						children: user.serviceAreas.join(", ")
					})] }) : null,
					user.inspectionFee ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-muted-foreground",
						children: [
							"Inspection fee ",
							formatNaira(user.inspectionFee),
							user.completedInspections != null ? ` · ${user.completedInspections} completed` : ""
						]
					}) : null
				]
			}),
			user.role === "inspector" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "pricing",
				className: "space-y-3 rounded-2xl border border-border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Typical inspection fee (optional)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Give students an idea of your usual inspection fees. Leave both blank if you prefer to discuss pricing before sending a quote. This range never sets the amount on an actual payment request."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeeRangeEditor, {})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs leading-relaxed text-muted-foreground",
				children: "Verification status comes from Fanecto operations review. Fanecto Verified is awarded separately by Fanecto and does not prove legal ownership of a property. For password and notification preferences, use Settings."
			})
		]
	});
}
function FeeRangeEditor() {
	const user = useCurrentFanectoUser();
	const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
	const [min, setMin] = (0, import_react.useState)(typeof user.feeRangeMin === "number" ? String(user.feeRangeMin) : "");
	const [max, setMax] = (0, import_react.useState)(typeof user.feeRangeMax === "number" ? String(user.feeRangeMax) : "");
	const published = formatFeeRange(user);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			published ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: ["Published: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: published
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "No public range — students see “Fee discussed before booking”."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "fee-min",
					children: "Minimum (₦)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "fee-min",
					className: "mt-1.5",
					inputMode: "numeric",
					value: min,
					onChange: (e) => setMin(e.target.value.replace(/\D/g, "")),
					placeholder: "e.g. 15000"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "fee-max",
					children: "Maximum (₦)"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "fee-max",
					className: "mt-1.5",
					inputMode: "numeric",
					value: max,
					onChange: (e) => setMax(e.target.value.replace(/\D/g, "")),
					placeholder: "e.g. 35000"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					onClick: () => {
						const v = validateFeeRange(min, max);
						if (!v.ok) {
							toast.error(v.error);
							return;
						}
						updateCurrentUser({
							feeRangeMin: v.min,
							feeRangeMax: v.max
						});
						toast.success(v.min != null ? "Fee range saved" : "Public fee range cleared");
					},
					children: "Save range"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					size: "sm",
					variant: "outline",
					onClick: () => {
						setMin("");
						setMax("");
						updateCurrentUser({
							feeRangeMin: void 0,
							feeRangeMax: void 0
						});
						toast.message("Range cleared");
					},
					children: "Clear"
				})]
			})
		]
	});
}
function Info({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-secondary/50 px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] uppercase tracking-wide text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-0.5 font-medium break-all",
			children: value
		})]
	});
}
//#endregion
export { ProfilePanel as t };
