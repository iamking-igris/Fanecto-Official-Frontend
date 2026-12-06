//#region node_modules/.nitro/vite/services/ssr/assets/contracts-D29mIISt.js
var byOperation = new Map([
	{
		operation: "auth.register",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.login",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.logout",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "auth.session",
		method: "GET",
		domain: "auth",
		status: "not_agreed"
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
		operation: "me.get",
		method: "GET",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "me.update",
		method: "PATCH",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "me.verifyIdentity",
		method: "POST",
		domain: "auth",
		status: "not_agreed"
	},
	{
		operation: "properties.list",
		method: "GET",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.get",
		method: "GET",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.create",
		method: "POST",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.update",
		method: "PATCH",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.draft",
		method: "PUT",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.publish",
		method: "POST",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.setStatus",
		method: "PATCH",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.setAvailability",
		method: "PATCH",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.mine",
		method: "GET",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.toggleSave",
		method: "POST",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "properties.saved",
		method: "GET",
		domain: "properties",
		status: "not_agreed"
	},
	{
		operation: "inspections.request",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.list",
		method: "GET",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.get",
		method: "GET",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.quote.create",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.quote.respond",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "inspections.accept",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.decline",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "inspections.access.approve",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
	},
	{
		operation: "inspections.access.decline",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "inspections.complete",
		method: "POST",
		domain: "inspections",
		status: "not_agreed"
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
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "conversations.create",
		method: "POST",
		domain: "messaging",
		status: "not_agreed"
	},
	{
		operation: "conversations.markRead",
		method: "POST",
		domain: "messaging",
		status: "not_agreed"
	},
	{
		operation: "messages.send",
		method: "POST",
		domain: "messaging",
		status: "not_agreed"
	},
	{
		operation: "messages.history",
		method: "GET",
		domain: "messaging",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "roommates.create",
		method: "POST",
		domain: "roommates",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "roommates.connection.pay",
		method: "POST",
		domain: "roommates",
		status: "not_agreed"
	},
	{
		operation: "roommates.connection.accept",
		method: "POST",
		domain: "roommates",
		status: "not_agreed"
	},
	{
		operation: "roommates.connection.decline",
		method: "POST",
		domain: "roommates",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "payments.history",
		method: "GET",
		domain: "payments",
		status: "not_agreed"
	},
	{
		operation: "payments.request.create",
		method: "POST",
		domain: "payments",
		status: "not_agreed"
	},
	{
		operation: "payments.request.pay",
		method: "POST",
		domain: "payments",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "notifications.markRead",
		method: "POST",
		domain: "notifications",
		status: "not_agreed"
	},
	{
		operation: "reports.create",
		method: "POST",
		domain: "reports",
		status: "not_agreed"
	},
	{
		operation: "admin.users.list",
		method: "GET",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "admin.users.suspend",
		method: "POST",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "admin.users.unsuspend",
		method: "POST",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "admin.verification.set",
		method: "POST",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "admin.verification.queue",
		method: "GET",
		domain: "admin",
		status: "not_agreed"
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
		status: "not_agreed"
	},
	{
		operation: "admin.payouts.advance",
		method: "POST",
		domain: "admin",
		status: "not_agreed"
	},
	{
		operation: "uploads.propertyImage",
		method: "POST",
		domain: "files",
		status: "not_agreed"
	},
	{
		operation: "uploads.profileImage",
		method: "POST",
		domain: "files",
		status: "not_agreed"
	},
	{
		operation: "uploads.identityDocument",
		method: "POST",
		domain: "files",
		status: "not_agreed"
	},
	{
		operation: "uploads.inspectionPhoto",
		method: "POST",
		domain: "files",
		status: "not_agreed"
	}
].map((e) => [e.operation, e]));
/** Look up a single operation's contract status. */
function endpointStatus(operation) {
	return byOperation.get(operation)?.status;
}
//#endregion
export { endpointStatus as t };
