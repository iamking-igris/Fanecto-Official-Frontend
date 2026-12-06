import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { F as useFanecto, P as useCurrentFanectoUser } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { a as SettingsSection, n as SettingRow, r as SettingsBack, t as Field } from "./settings-ui-CGtHuC8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.account-BRY2kp9Q.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AccountSettings() {
	const user = useCurrentFanectoUser();
	const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [area, setArea] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [editing, setEditing] = (0, import_react.useState)(false);
	const [errors, setErrors] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (!user) return;
		setEmail(user.email);
		setPhone(user.phone);
		setArea(user.area);
		setCity(user.city);
	}, [user?.id]);
	if (!user) return null;
	async function save() {
		const err = {};
		if (!email.trim() || !email.includes("@")) err.email = "Enter a valid email";
		if (!phone.trim() || phone.replace(/\D/g, "").length < 10) err.phone = "Enter a valid phone number";
		setErrors(err);
		if (Object.keys(err).length) return;
		const res = await updateCurrentUser({
			email: email.trim(),
			phone: phone.trim(),
			area: area.trim(),
			city: city.trim()
		});
		if (!res.ok) {
			toast.error(res.error ?? "Could not save your account details.");
			return;
		}
		setEditing(false);
		if (res.unsupported?.length) toast.message(`Saved phone. Not saved to the server (no backend field yet): ${res.unsupported.join(", ")}`);
		else toast.success("Account details saved");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBack, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Account",
				description: "Contact details for your Fanecto account."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsSection, {
				title: "Contact",
				children: !editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "divide-y divide-border",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
							label: "Email",
							value: user.email
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
							label: "Phone",
							value: user.phone
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingRow, {
							label: "Location",
							value: `${user.area || "—"}, ${user.city || "—"}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "px-4 py-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => setEditing(true),
								children: "Edit account"
							})
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Email",
							error: errors.email,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: email,
								onChange: (e) => setEmail(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Phone",
							error: errors.phone,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								value: phone,
								onChange: (e) => setPhone(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Area",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: area,
									onChange: (e) => setArea(e.target.value)
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "City",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									value: city,
									onChange: (e) => setCity(e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								size: "sm",
								onClick: save,
								children: "Save"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: () => {
									setEditing(false);
									setEmail(user.email);
									setPhone(user.phone);
									setArea(user.area);
									setCity(user.city);
									setErrors({});
								},
								children: "Cancel"
							})]
						})
					]
				})
			})
		]
	});
}
//#endregion
export { AccountSettings as component };
