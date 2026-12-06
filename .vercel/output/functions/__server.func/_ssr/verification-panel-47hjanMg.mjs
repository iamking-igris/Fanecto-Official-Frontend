import { F as useFanecto, P as useCurrentFanectoUser } from "./store-BosW5SSx.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-avatar+[...].mjs";
import { t as Button } from "./button-Ca5uUffC.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Label } from "./label---QV-ry4.mjs";
import { t as Card } from "./card-DA_X49PA.mjs";
import { t as FanectoVerifiedBadge } from "./badges-BR2sVah-.mjs";
import { t as Input } from "./input-DdwPoaIc.mjs";
import { a as VerificationPill } from "./status-pill-VplHerQ-.mjs";
import { t as PageHeader } from "./page-header-DJ4scXcT.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verification-panel-47hjanMg.js
var import_jsx_runtime = require_jsx_runtime();
function VerificationPanel() {
	const user = useCurrentFanectoUser();
	const record = useFanecto((s) => s.verifications.find((v) => v.userId === user?.id));
	const submitVerification = useFanecto((s) => s.submitVerification);
	if (!user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Trust",
				title: "Verification",
				description: "Basic verification is an operational gate (ID and phone, kept private). Fanecto Verified is a separate designation awarded by Fanecto after observation — it is not sold and not automatic."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
				className: "space-y-3 p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationPill, { status: user.verificationStatus }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FanectoVerifiedBadge, { user })]
					}),
					record?.reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-destructive",
						children: record.reason
					}) : null,
					record?.hasIdOnFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "A National ID is on file for review. The number and document are never shown on public profiles."
					}) : null
				]
			}),
			(user.verificationStatus === "unverified" || user.verificationStatus === "rejected") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-3",
				onSubmit: async (e) => {
					e.preventDefault();
					const res = await submitVerification(user.id);
					if (!res.ok) toast.error(res.error ?? "Could not submit verification.");
					else toast.success("Submitted for review. Nothing sensitive is shown publicly.");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "Phone" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1.5",
						defaultValue: user.phone
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, { children: "National ID (private)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						className: "mt-1.5",
						placeholder: "Stored privately — never displayed"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Do not paste ID numbers into messages or listings. Operations review this off the public marketplace."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Submit for review"
					})
				]
			}),
			user.verificationStatus === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Your verification is being reviewed. Eligible listing actions stay gated for agents until it’s approved."
			}) : null
		]
	});
}
//#endregion
export { VerificationPanel as t };
