import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { L as useCurrentFanectoUser, R as useFanecto } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { t as Switch } from "./switch-bTtMeABZ.mjs";
import { a as SettingsSection, r as SettingsBack } from "./settings-ui-CGtHuC8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.notifications-7Jkxu0g6.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var defaults = () => ({
	emailTransactional: true,
	emailMarketing: false,
	pushMessages: true,
	pushPayments: true,
	pushInspections: true
});
function NotificationSettings() {
	const user = useCurrentFanectoUser();
	const updateCurrentUser = useFanecto((s) => s.updateCurrentUser);
	const [prefs, setPrefs] = (0, import_react.useState)(defaults());
	(0, import_react.useEffect)(() => {
		if (!user) return;
		setPrefs(user.notificationPreferences ?? defaults());
	}, [user?.id]);
	if (!user) return null;
	function save(next) {
		setPrefs(next);
		updateCurrentUser({ notificationPreferences: next });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBack, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Notifications",
				description: "Choose what you hear about on this device."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsSection, {
				title: "Alerts",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-border",
					children: [
						["emailTransactional", "Email for payments and inspections"],
						["emailMarketing", "Product updates by email"],
						["pushMessages", "New messages"],
						["pushPayments", "Payment updates"],
						["pushInspections", "Inspection updates"]
					].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-4 px-4 py-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: key,
							className: "cursor-pointer font-normal leading-snug",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
							id: key,
							checked: prefs[key],
							onCheckedChange: (v) => save({
								...prefs,
								[key]: v
							})
						})]
					}, key))
				})
			})
		]
	});
}
//#endregion
export { NotificationSettings as component };
