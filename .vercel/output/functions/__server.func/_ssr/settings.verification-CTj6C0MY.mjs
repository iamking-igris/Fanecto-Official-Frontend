import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { L as useCurrentFanectoUser, R as useFanecto } from "./store-Bc5K6yAV.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
import { a as SettingsSection, r as SettingsBack } from "./settings-ui-CGtHuC8j.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.verification-CTj6C0MY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function VerificationSettings() {
	const user = useCurrentFanectoUser();
	if (!user) return null;
	if (user.role !== "inspector") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBack, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Identity verification",
			description: "This step is for inspectors."
		})]
	});
	const status = user.verificationStatus === "pending" ? "Submitted / under review" : user.verificationStatus;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsBack, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				title: "Identity verification",
				description: "Submission only. Fanecto reviews it — you cannot approve yourself."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsSection, {
				title: "Status",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 p-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Current status: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium capitalize",
							children: status
						})] }),
						user.identityDocumentLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-muted-foreground",
							children: ["Document label on file: ", user.identityDocumentLabel]
						}) : null,
						user.verificationStatus === "unverified" || user.verificationStatus === "rejected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdentitySubmitForm, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Your submission is with Fanecto operations. This demo does not automatically approve identity."
						})
					]
				})
			})
		]
	});
}
function IdentitySubmitForm() {
	const submitIdentityVerification = useFanecto((s) => s.submitIdentityVerification);
	const [label, setLabel] = (0, import_react.useState)("National ID (demo label)");
	const [fileName, setFileName] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs text-muted-foreground",
					children: "Document type"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm",
					value: label,
					onChange: (e) => setLabel(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "National ID (demo label)" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Passport (demo label)" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Driver licence (demo label)" })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "File (local demo only)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "file",
						accept: "image/*,.pdf",
						onChange: (e) => setFileName(e.target.files?.[0]?.name ?? "")
					}),
					fileName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs text-muted-foreground",
						children: ["Selected: ", fileName]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				size: "sm",
				onClick: () => {
					const res = submitIdentityVerification(label + (fileName ? ` · ${fileName}` : ""));
					if (!res.ok) toast.error(res.error);
					else toast.success("Submitted for review (demo) — not a real identity check");
				},
				children: "Submit for review"
			})
		]
	});
}
//#endregion
export { VerificationSettings as component };
