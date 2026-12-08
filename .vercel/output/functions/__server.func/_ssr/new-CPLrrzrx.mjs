import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser, n as HOSTEL_AMENITIES, s as SCHOOLS } from "./store-CG2WkcED.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as Textarea } from "./textarea-B7oj93kz.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as RoleGate } from "./role-gate-DAI3xFie.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/new-CPLrrzrx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NewRoommate() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleGate, {
		allow: ["student", "seeker"],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Form, {})
	});
}
function Form() {
	const user = useCurrentFanectoUser();
	const createRoommateListing = useFanecto((s) => s.createRoommateListing);
	const navigate = useNavigate();
	const [title, setTitle] = (0, import_react.useState)("");
	const [location, setLocation] = (0, import_react.useState)(user?.area ? `${user.area}, Lagos` : "Yaba, Lagos");
	const [area, setArea] = (0, import_react.useState)(user?.area ?? "Yaba, Akoka");
	const [housingType, setHousingType] = (0, import_react.useState)("Mini-flat");
	const [budget, setBudget] = (0, import_react.useState)("400000");
	const [spaces, setSpaces] = (0, import_react.useState)("1");
	const [moveIn, setMoveIn] = (0, import_react.useState)("2026-11-01");
	const [images, setImages] = (0, import_react.useState)([]);
	const [gender, setGender] = (0, import_react.useState)("female");
	const [lookingFor, setLookingFor] = (0, import_react.useState)("any");
	const [age, setAge] = (0, import_react.useState)("21");
	const [occupation, setOccupation] = (0, import_react.useState)("Student");
	const [level, setLevel] = (0, import_react.useState)("200 Level");
	const [school, setSchool] = (0, import_react.useState)(user?.school ?? SCHOOLS[0]);
	const [bio, setBio] = (0, import_react.useState)("");
	const [amenities, setAmenities] = (0, import_react.useState)([]);
	const [preview, setPreview] = (0, import_react.useState)(false);
	function toggleAmenity(a) {
		setAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);
	}
	function addPhotos(files) {
		if (!files) return;
		Array.from(files).forEach((file) => {
			if (!file.type.startsWith("image/")) return;
			const url = URL.createObjectURL(file);
			setImages((prev) => [...prev, url]);
		});
	}
	async function publish() {
		if (!user) return;
		if (!title.trim()) {
			toast.error("Add a post title");
			return;
		}
		const res = await createRoommateListing({
			displayName: user.displayName,
			title: title.trim(),
			school,
			campus: user.campus ?? "",
			location: location.trim(),
			preferredArea: area.trim(),
			housingType,
			budget: Number(budget) || 0,
			moveIn,
			roommatesWanted: Math.max(1, Number(spaces) || 1),
			amenities,
			bio: bio.trim() || "Looking for a roommate for a shared housing arrangement.",
			images: images.length > 0 ? images : ["https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80"],
			gender,
			lookingFor,
			age: Number(age) || void 0,
			occupation,
			level,
			avatarUrl: user.avatar
		});
		if (!res.ok) {
			toast.error(res.error ?? "Could not publish the listing.");
			return;
		}
		if (res.unsupported?.length) toast.message(`Listing published. Not saved to the server (no backend field yet): ${res.unsupported.join(", ")}`);
		else toast.success("Listing published — free");
		navigate({
			to: "/roommates/$id",
			params: { id: res.id }
		});
	}
	if (preview) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-2xl font-medium",
				children: "Preview"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "overflow-hidden p-0",
				children: [(images[0], /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: images[0] ?? "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
					alt: "",
					className: "aspect-[16/10] w-full object-cover"
				})), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: location
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: title || "Untitled"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								housingType,
								" · ₦",
								Number(budget).toLocaleString(),
								" / year · ",
								spaces,
								" space(s)"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [
								user?.displayName,
								" · ",
								gender,
								" · Looking for ",
								lookingFor
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1",
							children: amenities.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-secondary px-2 py-0.5 text-xs",
								children: a
							}, a))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: bio || "No description"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: publish,
					children: "Publish listing — Free"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setPreview(false),
					children: "Edit"
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg space-y-8 pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl font-medium",
				children: "Post a roommate listing"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted-foreground",
				children: "Free to post. Others pay ₦3,000 to request a connection — you accept or decline."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-medium",
						children: "1 · The place"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Photos" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "file",
							accept: "image/*",
							multiple: true,
							className: "mt-1.5 cursor-pointer",
							onChange: (e) => {
								addPhotos(e.target.files);
								e.target.value = "";
							}
						}),
						images.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: images.map((src) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src,
									alt: "",
									className: "size-20 rounded-lg object-cover"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "absolute -right-1 -top-1 rounded-full bg-destructive px-1.5 text-xs text-destructive-foreground",
									onClick: () => setImages((prev) => prev.filter((x) => x !== src)),
									children: "×"
								})]
							}, src))
						}) : null
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "title",
						children: "Post title"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "title",
						className: "mt-1.5",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: "e.g. Mini-flat near Jibowu — one roommate needed"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "loc",
							children: "Location"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "loc",
							className: "mt-1.5",
							value: location,
							onChange: (e) => setLocation(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "area",
							children: "Preferred area"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "area",
							className: "mt-1.5",
							value: area,
							onChange: (e) => setArea(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "ht",
							children: "Housing type"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "ht",
							className: "mt-1.5",
							value: housingType,
							onChange: (e) => setHousingType(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "budget",
							children: "Rent / contribution (₦ / year)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "budget",
							className: "mt-1.5",
							value: budget,
							onChange: (e) => setBudget(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "spaces",
							children: "Roommate spaces"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "spaces",
							className: "mt-1.5",
							value: spaces,
							onChange: (e) => setSpaces(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "move",
							children: "Move-in date"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "move",
							type: "date",
							className: "mt-1.5",
							value: moveIn,
							onChange: (e) => setMoveIn(e.target.value)
						})] })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-lg font-medium",
						children: "2 · About you"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Gender" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1.5 flex flex-wrap gap-2",
							children: [
								"male",
								"female",
								"other"
							].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setGender(g),
								className: cn("min-h-10 rounded-full px-3 text-sm capitalize", gender === g ? "bg-primary text-primary-foreground" : "bg-secondary"),
								children: g
							}, g))
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "age",
							children: "Age"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "age",
							className: "mt-1.5",
							value: age,
							onChange: (e) => setAge(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "occ",
							children: "Student / occupation"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "occ",
							className: "mt-1.5",
							value: occupation,
							onChange: (e) => setOccupation(e.target.value)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "level",
							children: "Level / year"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "level",
							className: "mt-1.5",
							value: level,
							onChange: (e) => setLevel(e.target.value)
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "school",
						children: "School / institution"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "school",
						className: "mt-1.5",
						value: school,
						onChange: (e) => setSchool(e.target.value)
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "3 · Who are you looking for?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						"male",
						"female",
						"any"
					].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setLookingFor(g),
						className: cn("min-h-10 rounded-full px-3 text-sm capitalize", lookingFor === g ? "bg-primary text-primary-foreground" : "bg-secondary"),
						children: g === "any" ? "Any" : g
					}, g))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "4 · Hostel amenities"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: HOSTEL_AMENITIES.map((a) => {
						const on = amenities.includes(a);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => toggleAmenity(a),
							className: cn("min-h-10 rounded-full border px-3 text-sm", on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary"),
							children: a
						}, a);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-lg font-medium",
					children: "5 · Description"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					className: "min-h-28",
					value: bio,
					onChange: (e) => setBio(e.target.value),
					placeholder: "Describe the housing situation, available space, and move-in details."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				className: "w-full sm:w-auto",
				onClick: () => setPreview(true),
				children: "Preview & publish"
			})
		]
	});
}
//#endregion
export { NewRoommate as component };
