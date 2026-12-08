//#region node_modules/.nitro/vite/services/ssr/assets/contracts-TXv1QkUj.js
var byOperation = new Map([
	{
		operation: "auth.register",
		method: "POST",
		domain: "auth",
		status: "agreed"
	},
	{
		operation: "auth.login",
		method: "POST",
		domain: "auth",
		status: "agreed"
	},
	{
		operation: "auth.logout",
		method: "POST",
		domain: "auth",
		status: "agreed",
		note: "stateless JWT — no server endpoint; agreed behaviour is client-side token discard"
	},
	{
		operation: "auth.session",
		method: "GET",
		domain: "auth",
		status: "agreed",
		note: "GET /auth/me"
	},
	{
		operation: "auth.password.forgot",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.password.reset",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.password.change",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.account.delete",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.email.verify",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.google.start",
		method: "GET",
		domain: "auth",
		status: "agreed",
		note: "start contract confirmed (returns configured flag + PKCE authorization_url); full sign-in blocked on auth.google.callback + GOOGLE_* env"
	},
	{
		operation: "auth.google.callback",
		method: "GET",
		domain: "auth",
		status: "not_agreed",
		note: "callback currently returns ok:false always — exchange unwired"
	},
	{
		operation: "me.get",
		method: "GET",
		domain: "auth",
		status: "agreed",
		note: "GET /auth/me"
	},
	{
		operation: "me.update",
		method: "PATCH",
		domain: "auth",
		status: "agreed",
		note: "PATCH /auth/me (ProfileUpdate, exclude_unset; role/privileged fields are absent from the model)"
	},
	{
		operation: "me.verifyIdentity",
		method: "POST",
		domain: "auth",
		status: "agreed",
		note: "POST /auth/me/identity-verification (409 when already verified)"
	},
	{
		operation: "properties.list",
		method: "GET",
		domain: "properties",
		status: "agreed",
		note: "?state&area&status&limit (+mine= after gap-fill)"
	},
	{
		operation: "properties.get",
		method: "GET",
		domain: "properties",
		status: "agreed"
	},
	{
		operation: "properties.create",
		method: "POST",
		domain: "properties",
		status: "agreed"
	},
	{
		operation: "properties.update",
		method: "PATCH",
		domain: "properties",
		status: "agreed",
		note: "PATCH /properties/{id} — content fields only; status/verification_status/published_at are never editable"
	},
	{
		operation: "properties.draft",
		method: "PATCH",
		domain: "properties",
		status: "agreed",
		note: "rows start status=draft; draft content persists via PATCH /properties/{id}"
	},
	{
		operation: "properties.publish",
		method: "POST",
		domain: "properties",
		status: "agreed"
	},
	{
		operation: "properties.setStatus",
		method: "PATCH",
		domain: "properties",
		status: "not_agreed",
		note: "only publish exists (properties.publish); pause/unavailable transitions NOT IMPLEMENTED"
	},
	{
		operation: "properties.setAvailability",
		method: "PATCH",
		domain: "properties",
		status: "not_agreed",
		note: "Property has no availability field server-side"
	},
	{
		operation: "properties.mine",
		method: "GET",
		domain: "properties",
		status: "agreed",
		note: "GET /properties?mine=true (auth; owner or agent)"
	},
	{
		operation: "properties.toggleSave",
		method: "POST",
		domain: "properties",
		status: "agreed",
		note: "POST /properties/{id}/save (idempotent add)"
	},
	{
		operation: "properties.unsave",
		method: "DELETE",
		domain: "properties",
		status: "agreed",
		note: "DELETE /properties/{id}/save"
	},
	{
		operation: "properties.saved",
		method: "GET",
		domain: "properties",
		status: "agreed",
		note: "GET /properties/saved (auth)"
	},
	{
		operation: "properties.images.attach",
		method: "POST",
		domain: "properties",
		status: "agreed",
		note: "POST /properties/{id}/images — links a caller-owned property_image object_key (gap-fill: PropertyImage rows were previously read-only)"
	},
	{
		operation: "properties.images.detach",
		method: "DELETE",
		domain: "properties",
		status: "agreed",
		note: "DELETE /properties/{id}/images/{imageId} (owner/agent/admin only)"
	},
	{
		operation: "inspections.request",
		method: "POST",
		domain: "inspections",
		status: "agreed"
	},
	{
		operation: "inspections.list",
		method: "GET",
		domain: "inspections",
		status: "agreed",
		note: "GET /inspections/mine (role-scoped)"
	},
	{
		operation: "inspections.get",
		method: "GET",
		domain: "inspections",
		status: "agreed"
	},
	{
		operation: "inspections.quote.create",
		method: "POST",
		domain: "inspections",
		status: "agreed"
	},
	{
		operation: "inspections.quote.respond",
		method: "POST",
		domain: "inspections",
		status: "agreed"
	},
	{
		operation: "inspections.quote.withdraw",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.quote.pay",
		method: "POST",
		domain: "inspections",
		status: "agreed",
		note: "server verifies with provider (mock until PAYMENT_* configured)"
	},
	{
		operation: "inspections.accept",
		method: "POST",
		domain: "inspections",
		status: "agreed",
		note: "quote respond action=accept"
	},
	{
		operation: "inspections.decline",
		method: "POST",
		domain: "inspections",
		status: "agreed",
		note: "quote respond action=decline"
	},
	{
		operation: "inspections.schedule",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.suggestTime",
		method: "POST",
		domain: "inspections",
		status: "agreed",
		note: "access decision decision=suggest_time"
	},
	{
		operation: "inspections.access.approve",
		method: "POST",
		domain: "inspections",
		status: "agreed"
	},
	{
		operation: "inspections.access.decline",
		method: "POST",
		domain: "inspections",
		status: "agreed"
	},
	{
		operation: "inspections.start",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.report.saveDraft",
		method: "PUT",
		domain: "inspections",
		status: "not_agreed",
		note: "drafts stay local until a draft endpoint exists"
	},
	{
		operation: "inspections.report.get",
		method: "GET",
		domain: "inspections",
		status: "agreed",
		note: "GET /inspections/{id}/report (viewer-scoped: seeker/inspector/landlord; 404 when no report)"
	},
	{
		operation: "inspections.complete",
		method: "POST",
		domain: "inspections",
		status: "agreed",
		note: "POST /inspections/{id}/report — submission completes the inspection"
	},
	{
		operation: "inspections.cancel",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.notCompleted",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.rate",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.refund.start",
		method: "POST",
		domain: "inspections",
		status: "not_agreed",
		note: "server auto-creates refund on access decline only"
	},
	{
		operation: "inspections.availability.get",
		method: "GET",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.availability.save",
		method: "PUT",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "conversations.list",
		method: "GET",
		domain: "messaging",
		status: "agreed"
	},
	{
		operation: "conversations.create",
		method: "POST",
		domain: "messaging",
		status: "not_agreed",
		note: "conversations are created implicitly by inspection pay / roommate accept"
	},
	{
		operation: "conversations.markRead",
		method: "POST",
		domain: "messaging",
		status: "not_agreed",
		note: "last_read_at unused server-side"
	},
	{
		operation: "messages.send",
		method: "POST",
		domain: "messaging",
		status: "agreed",
		note: "gated: inspection chat after payment, roommate chat after paid+accepted"
	},
	{
		operation: "messages.history",
		method: "GET",
		domain: "messaging",
		status: "agreed"
	},
	{
		operation: "messages.unreadCount",
		method: "GET",
		domain: "messaging",
		status: "not_agreed"
	},
	{
		operation: "roommates.list",
		method: "GET",
		domain: "roommates",
		status: "agreed",
		note: "public active-only list"
	},
	{
		operation: "roommates.create",
		method: "POST",
		domain: "roommates",
		status: "agreed"
	},
	{
		operation: "roommates.update",
		method: "PATCH",
		domain: "roommates",
		status: "not_agreed"
	},
	{
		operation: "roommates.setStatus",
		method: "PATCH",
		domain: "roommates",
		status: "not_agreed"
	},
	{
		operation: "roommates.connect",
		method: "POST",
		domain: "roommates",
		status: "agreed",
		note: "POST /roommates/listings/{id}/connect — requests connection"
	},
	{
		operation: "roommates.connections.list",
		method: "GET",
		domain: "roommates",
		status: "agreed",
		note: "GET /roommates/connections — own rows where caller is seeker or owner (gap-fill: decide existed, listing did not)"
	},
	{
		operation: "roommates.connection.pay",
		method: "POST",
		domain: "roommates",
		status: "agreed",
		note: "₦3,000 charged inline by the connect endpoint (server verifies before creating the connection)"
	},
	{
		operation: "roommates.connection.accept",
		method: "POST",
		domain: "roommates",
		status: "agreed",
		note: "POST /roommates/connections/{id}/decide {accept:true}"
	},
	{
		operation: "roommates.connection.decline",
		method: "POST",
		domain: "roommates",
		status: "agreed",
		note: "POST /roommates/connections/{id}/decide {accept:false}"
	},
	{
		operation: "agreements.create",
		method: "POST",
		domain: "agreements",
		status: "not_agreed"
	},
	{
		operation: "agreements.list",
		method: "GET",
		domain: "agreements",
		status: "not_agreed"
	},
	{
		operation: "agreements.get",
		method: "GET",
		domain: "agreements",
		status: "not_agreed"
	},
	{
		operation: "agreements.propose",
		method: "POST",
		domain: "agreements",
		status: "not_agreed"
	},
	{
		operation: "agreements.accept",
		method: "POST",
		domain: "agreements",
		status: "not_agreed"
	},
	{
		operation: "agreements.reject",
		method: "POST",
		domain: "agreements",
		status: "not_agreed"
	},
	{
		operation: "agreements.end",
		method: "POST",
		domain: "agreements",
		status: "not_agreed"
	},
	{
		operation: "payments.rent.pay",
		method: "POST",
		domain: "payments",
		status: "agreed",
		note: "POST /payments/rent-requests/{id}/pay"
	},
	{
		operation: "payments.history",
		method: "GET",
		domain: "payments",
		status: "agreed"
	},
	{
		operation: "payments.request.create",
		method: "POST",
		domain: "payments",
		status: "agreed"
	},
	{
		operation: "payments.request.pay",
		method: "POST",
		domain: "payments",
		status: "agreed",
		note: "same endpoint as rent.pay"
	},
	{
		operation: "payouts.request",
		method: "POST",
		domain: "payments",
		status: "not_agreed"
	},
	{
		operation: "payouts.list",
		method: "GET",
		domain: "payments",
		status: "not_agreed"
	},
	{
		operation: "payoutAccounts.save",
		method: "POST",
		domain: "payments",
		status: "not_agreed"
	},
	{
		operation: "payoutAccounts.list",
		method: "GET",
		domain: "payments",
		status: "not_agreed"
	},
	{
		operation: "reviews.create",
		method: "POST",
		domain: "reviews",
		status: "not_agreed"
	},
	{
		operation: "reviews.list",
		method: "GET",
		domain: "reviews",
		status: "not_agreed"
	},
	{
		operation: "notifications.list",
		method: "GET",
		domain: "notifications",
		status: "agreed"
	},
	{
		operation: "notifications.markRead",
		method: "POST",
		domain: "notifications",
		status: "agreed",
		note: "POST /notifications/{id}/read (404 for missing or foreign notification)"
	},
	{
		operation: "reports.create",
		method: "POST",
		domain: "reports",
		status: "not_agreed"
	},
	{
		operation: "support.ticket.create",
		method: "POST",
		domain: "support",
		status: "agreed"
	},
	{
		operation: "support.ticket.list",
		method: "GET",
		domain: "support",
		status: "agreed",
		note: "own tickets only; no detail/replies/status endpoints"
	},
	{
		operation: "admin.users.list",
		method: "GET",
		domain: "admin",
		status: "agreed"
	},
	{
		operation: "admin.users.suspend",
		method: "POST",
		domain: "admin",
		status: "agreed",
		note: "POST /admin/users/{id}/status {status:'suspended'}"
	},
	{
		operation: "admin.users.unsuspend",
		method: "POST",
		domain: "admin",
		status: "agreed",
		note: "POST /admin/users/{id}/status {status:'active'}"
	},
	{
		operation: "admin.verification.set",
		method: "POST",
		domain: "admin",
		status: "agreed"
	},
	{
		operation: "admin.verification.queue",
		method: "GET",
		domain: "admin",
		status: "agreed",
		note: "derived client-side from GET /admin/users (verification_status filter)"
	},
	{
		operation: "admin.reports.resolve",
		method: "POST",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "admin.reviews.hide",
		method: "POST",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "admin.auditLogs",
		method: "GET",
		domain: "admin",
		status: "not_agreed",
		note: "audit table is write-only server-side"
	},
	{
		operation: "admin.payouts.advance",
		method: "POST",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "admin.inspector.activate",
		method: "POST",
		domain: "admin",
		status: "agreed",
		note: "POST /admin/inspectors/{id}/activate"
	},
	{
		operation: "uploads.propertyImage",
		method: "POST",
		domain: "files",
		status: "agreed",
		note: "presign purpose=property_image (public)"
	},
	{
		operation: "uploads.profileImage",
		method: "POST",
		domain: "files",
		status: "agreed",
		note: "presign purpose=avatar (public)"
	},
	{
		operation: "uploads.identityDocument",
		method: "POST",
		domain: "files",
		status: "agreed",
		note: "presign purpose=id_document (auth+ownership to read)"
	},
	{
		operation: "uploads.inspectionPhoto",
		method: "POST",
		domain: "files",
		status: "agreed",
		note: "presign purpose=inspection_photo (auth+ownership to read)"
	}
].map((e) => [e.operation, e]));
/** Look up a single operation's contract status. */
function endpointStatus(operation) {
	return byOperation.get(operation)?.status;
}
//#endregion
export { endpointStatus as t };
