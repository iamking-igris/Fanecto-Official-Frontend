/**
 * Backend contract status markers.
 *
 * Nothing in this file describes a working endpoint. Each product operation is
 * declared with an explicit agreement status so the UI can never imply that a
 * backend round-trip happened when none exists.
 *
 * `ApiEndpoint` describes an operation's EXISTENCE, not its implementation:
 *   - "agreed"        contract signed off; safe to write a service for it
 *   - "proposed"      documented by us, awaiting backend confirmation
 *   - "not_agreed"    required by the UI, contract not started
 *
 * See docs/api-contracts/<domain>.md for the per-domain documentation.
 */

/** How far along a given operation's contract is. */
export type ContractStatus = "agreed" | "proposed" | "not_agreed";

/** A product operation that the frontend needs from FastAPI. */
export interface ApiEndpoint {
  /** Stable operation key, e.g. "inspections.quote.create". Never a URL. */
  operation: string;
  /** Proposed HTTP verb. Proposal only until status is "agreed". */
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Product domain this operation belongs to. */
  domain: string;
  status: ContractStatus;
  /** Human note on what is blocking agreement. */
  note?: string;
}

/**
 * Registry of every operation the frontend needs.
 *
 * Statuses are intentionally pessimistic: with no backend contract agreed yet,
 * every entry starts as "not_agreed" or "proposed". Promote to "agreed" only
 * when the FastAPI contract is confirmed — never to silence a warning.
 */
export const ENDPOINTS: readonly ApiEndpoint[] = [
  // --- Authentication & accounts -----------------------------------------
  // Agreed 2026-12-03: verified against the running FastAPI OpenAPI schema and
  // endpoint source (see docs/integration/INTEGRATION_AUDIT.md).
  { operation: "auth.register", method: "POST", domain: "auth", status: "agreed" },
  { operation: "auth.login", method: "POST", domain: "auth", status: "agreed" },
  {
    operation: "auth.logout",
    method: "POST",
    domain: "auth",
    status: "agreed",
    note: "stateless JWT — no server endpoint; agreed behaviour is client-side token discard",
  },
  { operation: "auth.session", method: "GET", domain: "auth", status: "agreed", note: "GET /auth/me" },
  { operation: "auth.journeyGuide.status", method: "GET", domain: "auth", status: "agreed", note: "GET /auth/me/journey-guide — account, role and version scoped" },
  { operation: "auth.journeyGuide.advance", method: "POST", domain: "auth", status: "agreed", note: "POST /auth/me/journey-guide {version, step, acknowledge} — sequential progress and final acknowledgement" },
  { operation: "auth.password.forgot", method: "POST", domain: "auth", status: "agreed" },
  { operation: "auth.password.reset", method: "POST", domain: "auth", status: "agreed" },
  {
    operation: "auth.password.change",
    method: "POST",
    domain: "auth",
    status: "agreed",
    note: "POST /auth/password/change {current_password, new_password} → {ok:true}; wrong current password is 400",
  },
  { operation: "auth.account.delete", method: "POST", domain: "auth", status: "not_agreed" },
  { operation: "auth.email.verify", method: "POST", domain: "auth", status: "not_agreed" },
  {
    operation: "auth.google.start",
    method: "POST",
    domain: "auth",
    status: "agreed",
    note: "POST /auth/google/start — browser-bound PKCE authorization URL",
  },
  {
    operation: "auth.google.callback",
    method: "GET",
    domain: "auth",
    status: "agreed",
    note: "GET /auth/google/callback — verified Google identity, single-use handoff",
  },
  { operation: "auth.google.complete", method: "POST", domain: "auth", status: "agreed", note: "POST /auth/google/complete — consume handoff with browser proof, create or link account" },
  { operation: "me.get", method: "GET", domain: "auth", status: "agreed", note: "GET /auth/me" },
  {
    operation: "me.update",
    method: "PATCH",
    domain: "auth",
    status: "agreed",
    note: "PATCH /auth/me — names, phone, display_name, avatar_object_key, bio, school, campus, area, city, inspector_fee_min/max, agent service_areas (null clears). Role and email stay server-owned.",
  },
  {
    operation: "me.verifyIdentity",
    method: "POST",
    domain: "auth",
    status: "agreed",
    note: "POST /auth/me/identity-verification {document_label, document_object_key} after an id_document upload (409 when already verified)",
  },

  // --- Properties & listings ----------------------------------------------
  { operation: "properties.list", method: "GET", domain: "properties", status: "agreed", note: "?state&area&status&limit (+mine=). Geo: min_lat&max_lat&min_lng&max_lng (all four) or lat&lng&radius_km (all three). distance_km is read-only on near searches." },
  { operation: "properties.get", method: "GET", domain: "properties", status: "agreed" },
  { operation: "properties.create", method: "POST", domain: "properties", status: "agreed" },
  {
    operation: "properties.update",
    method: "PATCH",
    domain: "properties",
    status: "agreed",
    note: "PATCH /properties/{id} — content fields only; status/verification_status/published_at are never editable",
  },
  {
    operation: "properties.draft",
    method: "PATCH",
    domain: "properties",
    status: "agreed",
    note: "rows start status=draft; draft content persists via PATCH /properties/{id}",
  },
  {
    operation: "properties.publish",
    method: "POST",
    domain: "properties",
    status: "agreed",
    note: "POST /properties/{id}/publish — draft, unpublished, or rented (relist) → published",
  },
  {
    operation: "properties.unpublish",
    method: "POST",
    domain: "properties",
    status: "agreed",
    note: "POST /properties/{id}/unpublish — published → unpublished; draft or rented is 409",
  },
  {
    operation: "properties.delete",
    method: "DELETE",
    domain: "properties",
    status: "agreed",
    note: "DELETE /properties/{id} soft-deletes; 409 while an active paid rental exists",
  },
  {
    operation: "properties.setStatus",
    method: "PATCH",
    domain: "properties",
    status: "not_agreed",
    note: "status is not a PATCH field; use publish, unpublish, or delete",
  },
  {
    operation: "properties.setAvailability",
    method: "PATCH",
    domain: "properties",
    status: "not_agreed",
    note: "No separate endpoint. available_units is a content field on POST/PATCH /properties",
  },
  { operation: "properties.mine", method: "GET", domain: "properties", status: "agreed", note: "GET /properties?mine=true and GET /properties/mine (auth; owner, agent-posted, or actively managed)" },
  { operation: "properties.toggleSave", method: "POST", domain: "properties", status: "agreed", note: "POST /properties/{id}/save (idempotent add)" },
  { operation: "properties.unsave", method: "DELETE", domain: "properties", status: "agreed", note: "DELETE /properties/{id}/save" },
  { operation: "properties.saved", method: "GET", domain: "properties", status: "agreed", note: "GET /properties/saved (auth)" },
  {
    operation: "properties.images.attach",
    method: "POST",
    domain: "properties",
    status: "agreed",
    note: "POST /properties/{id}/images — links a caller-owned property_image object_key (gap-fill: PropertyImage rows were previously read-only)",
  },
  {
    operation: "properties.images.detach",
    method: "DELETE",
    domain: "properties",
    status: "agreed",
    note: "DELETE /properties/{id}/images/{imageId} — row and stored object; next image becomes cover",
  },
  {
    operation: "properties.images.cover",
    method: "POST",
    domain: "properties",
    status: "agreed",
    note: "POST /properties/{id}/images/{imageId}/cover",
  },
  {
    operation: "properties.images.order",
    method: "PUT",
    domain: "properties",
    status: "agreed",
    note: "PUT /properties/{id}/images/order { image_ids } lists every image once",
  },

  // --- Inspections (primary differentiator) -------------------------------
  { operation: "inspections.request", method: "POST", domain: "inspections", status: "agreed" },
  { operation: "inspections.list", method: "GET", domain: "inspections", status: "agreed", note: "GET /inspections/mine (role-scoped)" },
  { operation: "inspections.get", method: "GET", domain: "inspections", status: "agreed" },
  { operation: "inspections.quote.create", method: "POST", domain: "inspections", status: "agreed" },
  { operation: "inspections.quote.respond", method: "POST", domain: "inspections", status: "agreed" },
  { operation: "inspections.quote.withdraw", method: "POST", domain: "inspections", status: "not_agreed" },
  { operation: "inspections.quote.pay", method: "POST", domain: "inspections", status: "agreed", note: "server verifies with provider (mock until PAYMENT_* configured)" },
  { operation: "inspections.accept", method: "POST", domain: "inspections", status: "agreed", note: "quote respond action=accept" },
  { operation: "inspections.decline", method: "POST", domain: "inspections", status: "agreed", note: "POST /inspections/{id}/decline (unquoted request); student quote decline uses quote respond" },
  { operation: "inspections.schedule", method: "POST", domain: "inspections", status: "not_agreed" },
  { operation: "inspections.suggestTime", method: "POST", domain: "inspections", status: "agreed", note: "POST /inspections/{id}/suggest-time; access decision=suggest_time remains compatible" },
  {
    operation: "inspections.acceptSuggestedTime",
    method: "POST",
    domain: "inspections",
    status: "agreed",
    note: "POST /inspections/{id}/accept-suggested-time",
  },
  {
    operation: "inspections.chatInspector",
    method: "POST",
    domain: "inspections",
    status: "agreed",
    note: "POST /inspections/{id}/chat-inspector opens or reuses the landlord/agent ↔ inspector conversation",
  },
  { operation: "inspections.access.approve", method: "POST", domain: "inspections", status: "agreed" },
  { operation: "inspections.access.decline", method: "POST", domain: "inspections", status: "agreed" },
  { operation: "inspections.start", method: "POST", domain: "inspections", status: "agreed", note: "POST /inspections/{id}/start" },
  { operation: "inspections.report.saveDraft", method: "PUT", domain: "inspections", status: "not_agreed", note: "drafts stay local until a draft endpoint exists" },
  {
    operation: "inspections.report.get",
    method: "GET",
    domain: "inspections",
    status: "agreed",
    note: "GET /inspections/{id}/report (viewer-scoped: seeker/inspector/landlord/managing agent; 404 when no report)",
  },
  {
    operation: "inspections.complete",
    method: "POST",
    domain: "inspections",
    status: "agreed",
    note: "POST /inspections/{id}/report — submission completes the inspection",
  },
  {
    operation: "inspections.cancel",
    method: "POST",
    domain: "inspections",
    status: "agreed",
    note: "POST /inspections/{id}/cancel with optional { reason }. Students, landlords, managing agents, inspectors, and admin.",
  },
  { operation: "inspections.notCompleted", method: "POST", domain: "inspections", status: "not_agreed" },
  { operation: "inspections.rate", method: "POST", domain: "inspections", status: "not_agreed" },
  { operation: "inspections.refund.start", method: "POST", domain: "inspections", status: "not_agreed", note: "server auto-creates refund on access decline only" },
  { operation: "inspections.availability.get", method: "GET", domain: "inspections", status: "agreed", note: "GET /auth/me includes inspector_availability" },
  { operation: "inspections.availability.save", method: "PUT", domain: "inspections", status: "agreed", note: "PUT /inspections/availability" },
  { operation: "agents.availability.get", method: "GET", domain: "agents", status: "agreed", note: "GET /agents/me/availability" },
  { operation: "agents.availability.save", method: "PUT", domain: "agents", status: "agreed", note: "PUT /agents/me/availability { on, days, notes?, service_areas? }" },

  // --- Messaging -----------------------------------------------------------
  { operation: "conversations.list", method: "GET", domain: "messaging", status: "agreed" },
  { operation: "conversations.create", method: "POST", domain: "messaging", status: "agreed", note: "POST /messages/conversations { property_id, body? } opens a rental chat. Agent-managed listings route to the managing agent." },
  {
    operation: "conversations.markRead",
    method: "POST",
    domain: "messaging",
    status: "agreed",
    note: "POST /messages/conversations/{id}/read → {conversation_id, last_read_at}",
  },
  { operation: "messages.send", method: "POST", domain: "messaging", status: "agreed", note: "gated: inspection chat after payment, roommate chat after paid+accepted" },
  { operation: "messages.history", method: "GET", domain: "messaging", status: "agreed" },
  { operation: "messages.get", method: "GET", domain: "messaging", status: "agreed", note: "Retrieve original reply or pinned message outside current history" },
  { operation: "messages.like", method: "PUT", domain: "messaging", status: "agreed", note: "Idempotent caller reaction; returns shared count" },
  { operation: "messages.pin", method: "PUT", domain: "messaging", status: "agreed", note: "Shared conversation pin; one pinned message per chat" },
  {
    operation: "messages.unreadCount",
    method: "GET",
    domain: "messaging",
    status: "agreed",
    note: "unread_count is on ConversationOut from GET /messages/conversations — no separate count route",
  },

  // --- Roommate matching ---------------------------------------------------
  {
    operation: "roommates.list",
    method: "GET",
    domain: "roommates",
    status: "agreed",
    note: "GET /roommates/listings is public and active-only; ?mine=true returns the caller's listings in every status",
  },
  { operation: "roommates.create", method: "POST", domain: "roommates", status: "agreed" },
  {
    operation: "roommates.update",
    method: "PATCH",
    domain: "roommates",
    status: "agreed",
    note: "PATCH /roommates/listings/{id} — owner; any content field",
  },
  {
    operation: "roommates.setStatus",
    method: "PATCH",
    domain: "roommates",
    status: "agreed",
    note: "same PATCH; status is active | paused | closed",
  },
  { operation: "roommates.connect", method: "POST", domain: "roommates", status: "agreed", note: "POST /roommates/listings/{id}/connect — requests connection" },
  {
    operation: "roommates.connections.list",
    method: "GET",
    domain: "roommates",
    status: "agreed",
    note: "GET /roommates/connections — own rows where caller is seeker or owner (gap-fill: decide existed, listing did not)",
  },
  {
    operation: "roommates.connection.pay",
    method: "POST",
    domain: "roommates",
    status: "agreed",
    note: "POST /roommates/connections/{id}/pay — owner approval required before checkout; verified capture unlocks chat",
  },
  { operation: "roommates.connection.accept", method: "POST", domain: "roommates", status: "agreed", note: "POST /roommates/connections/{id}/decide {accept:true}" },
  { operation: "roommates.connection.decline", method: "POST", domain: "roommates", status: "agreed", note: "POST /roommates/connections/{id}/decide {accept:false}" },

  // --- Agent management agreements ----------------------------------------
  { operation: "agreements.create", method: "POST", domain: "agreements", status: "agreed", note: "POST /agreements — landlord or agent proposal" },
  { operation: "agreements.list", method: "GET", domain: "agreements", status: "agreed", note: "GET /agreements — nested landlord/agent cards" },
  { operation: "agreements.get", method: "GET", domain: "agreements", status: "agreed", note: "GET /agreements/{agreement_id}" },
  { operation: "agreements.defaults", method: "GET", domain: "agreements", status: "agreed", note: "GET /agreements/defaults → { commission, responsibilities }" },
  { operation: "agreements.proposalOptions", method: "GET", domain: "agreements", status: "agreed", note: "GET /agreements/proposal-options?property_id=&agent_id=&landlord_id=&conversation_id=" },
  { operation: "agreements.propose", method: "POST", domain: "agreements", status: "agreed", note: "POST /agreements { property_id, agent_id?, landlord_id?, commission?, responsibilities?, conversation_id? }" },
  { operation: "agreements.decide", method: "POST", domain: "agreements", status: "agreed", note: "POST /agreements/{id}/decision" },
  { operation: "agreements.chat", method: "POST", domain: "agreements", status: "agreed", note: "POST /agreements/chat/{peer_id} — landlord↔agent" },
  { operation: "leads.landlords.list", method: "GET", domain: "leads", status: "agreed", note: "GET /leads/landlords?q=&city=&area=&limit=" },
  { operation: "leads.landlords.get", method: "GET", domain: "leads", status: "agreed", note: "GET /leads/landlords/{landlord_id}" },
  { operation: "leads.landlords.chat", method: "POST", domain: "leads", status: "agreed", note: "POST /leads/landlords/{landlord_id}/chat" },

  // --- Payments & financial ------------------------------------------------
  { operation: "payments.rent.respond", method: "POST", domain: "payments", status: "agreed", note: "POST /payments/rent-requests/{id}/respond — accept, decline or withdraw" },
  { operation: "payments.rent.verify", method: "POST", domain: "payments", status: "agreed", note: "POST /payments/rent-checkout/{reference}/verify — hosted payment return" },
  { operation: "payments.rent.pay", method: "POST", domain: "payments", status: "agreed", note: "POST /payments/rent-requests/{id}/pay" },
  { operation: "payments.history", method: "GET", domain: "payments", status: "agreed" },
  { operation: "payments.request.create", method: "POST", domain: "payments", status: "agreed" },
  { operation: "payments.request.pay", method: "POST", domain: "payments", status: "agreed", note: "same endpoint as rent.pay" },
  { operation: "payouts.request", method: "POST", domain: "payments", status: "not_agreed" },
  { operation: "payouts.list", method: "GET", domain: "payments", status: "agreed", note: "GET /payouts/me includes pending_payouts, commission_ledger, and totals" },
  { operation: "payoutAccounts.save", method: "POST", domain: "payments", status: "not_agreed" },
  { operation: "payoutAccounts.list", method: "GET", domain: "payments", status: "not_agreed" },

  // --- Reviews, notifications, reports -------------------------------------
  { operation: "reviews.create", method: "POST", domain: "reviews", status: "not_agreed" },
  { operation: "reviews.list", method: "GET", domain: "reviews", status: "not_agreed" },
  { operation: "notifications.push.config", method: "GET", domain: "notifications", status: "agreed" },
  { operation: "notifications.push.subscribe", method: "POST", domain: "notifications", status: "agreed" },
  { operation: "notifications.push.preferences", method: "PATCH", domain: "notifications", status: "agreed" },
  { operation: "notifications.push.unsubscribe", method: "DELETE", domain: "notifications", status: "agreed" },
  { operation: "notifications.push.test", method: "POST", domain: "notifications", status: "agreed" },
  { operation: "notifications.list", method: "GET", domain: "notifications", status: "agreed" },
  { operation: "notifications.summary", method: "GET", domain: "notifications", status: "agreed", note: "GET /notifications/summary and GET /badges — unread_messages, unread_notifications, pending_agreements, pending_inspections" },
  { operation: "notifications.markRead", method: "POST", domain: "notifications", status: "agreed", note: "POST /notifications/{id}/read (404 for missing or foreign notification)" },
  { operation: "realtime.ws", method: "GET", domain: "realtime", status: "agreed", note: "WebSocket /api/v1/ws?token= — live events; 4401 on invalid token" },
  { operation: "reports.create", method: "POST", domain: "reports", status: "not_agreed" },

  // --- Support -------------------------------------------------------------
  { operation: "support.ticket.create", method: "POST", domain: "support", status: "agreed" },
  { operation: "support.ticket.list", method: "GET", domain: "support", status: "agreed", note: "own tickets only; no detail/replies/status endpoints" },

  // --- Admin ----------------------------------------------------------------
  { operation: "admin.users.list", method: "GET", domain: "admin", status: "agreed" },
  { operation: "admin.users.suspend", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/users/{id}/status {status:'suspended'}" },
  { operation: "admin.users.unsuspend", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/users/{id}/status {status:'active'}" },
  { operation: "admin.verification.set", method: "POST", domain: "admin", status: "agreed" },
  {
    operation: "admin.verification.queue",
    method: "GET",
    domain: "admin",
    status: "agreed",
    note: "derived client-side from GET /admin/users (verification_status filter)",
  },
  { operation: "admin.reports.resolve", method: "POST", domain: "admin", status: "not_agreed" },
  { operation: "admin.reviews.hide", method: "POST", domain: "admin", status: "not_agreed" },
  {
    operation: "admin.auditLogs",
    method: "GET",
    domain: "admin",
    status: "agreed",
    note: "GET /admin/audit-logs?limit=100",
  },
  { operation: "admin.payouts.advance", method: "POST", domain: "admin", status: "not_agreed" },
  { operation: "admin.inspector.activate", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/inspectors/{id}/activate" },
  { operation: "admin.overview", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/overview?range=7d|30d|90d|12m|all" },
  { operation: "admin.analytics", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/analytics?range=" },
  { operation: "admin.revenue", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/revenue?range=&include_test=" },
  { operation: "admin.users.get", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/users/{id} admin profile" },
  { operation: "admin.users.patch", method: "PATCH", domain: "admin", status: "agreed", note: "PATCH /admin/users/{id} {display_name, role, account_status, verification_status, fanecto_verified}" },
  { operation: "admin.users.suspend.v2", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/users/{id}/suspend {reason, duration_hours}" },
  { operation: "admin.users.ban", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/users/{id}/ban {reason}" },
  { operation: "admin.users.restore", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/users/{id}/restore {reason?}" },
  { operation: "admin.users.delete", method: "DELETE", domain: "admin", status: "agreed", note: "DELETE /admin/users/{id}?confirm=<email> hard delete" },
  { operation: "admin.admins.list", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/admins" },
  { operation: "admin.admins.create", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/admins {email, password, display_name}" },
  { operation: "admin.admins.revoke", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/admins/{id}/revoke" },
  { operation: "admin.users.message", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/users/{id}/message {body, support_ticket_id?}" },
  { operation: "admin.support.list", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/support?status=&q=&page=" },
  { operation: "admin.support.reply", method: "POST", domain: "admin", status: "agreed", note: "POST /admin/support/{ticket_id}/reply {body, status?}" },
  { operation: "admin.search", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/search?q=&limit=" },
  { operation: "admin.settings.get", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/settings" },
  { operation: "admin.settings.patch", method: "PATCH", domain: "admin", status: "agreed", note: "PATCH /admin/settings with reason" },
  { operation: "admin.settings.history", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/settings/history?limit=" },
  { operation: "platform.config", method: "GET", domain: "platform", status: "agreed", note: "GET /platform/config public" },
  { operation: "admin.disputes.list", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/disputes" },
  { operation: "admin.disputes.get", method: "GET", domain: "admin", status: "agreed", note: "GET /admin/disputes/{id}" },
  { operation: "disputes.create", method: "POST", domain: "disputes", status: "agreed", note: "POST /disputes" },
  { operation: "disputes.mine", method: "GET", domain: "disputes", status: "agreed", note: "GET /disputes/mine" },

  // --- Files (local storage until R2 credentials are configured) -----------
  // One verified pipeline: POST /uploads/presign → PUT upload_url (raw bytes)
  // → POST /uploads/complete for public property media → GET /files/{key}.
  // Purposes: property_image, property_video, avatar, id_document,
  // inspection_photo (all in ALLOWED_PURPOSES).
  { operation: "uploads.propertyImage", method: "POST", domain: "files", status: "agreed", note: "presign purpose=property_image (public), then POST /uploads/complete" },
  {
    operation: "uploads.propertyVideo",
    method: "POST",
    domain: "files",
    status: "agreed",
    note: "presign purpose=property_video (public, max 100 MiB, video/mp4|webm|quicktime), then POST /uploads/complete; store public_url as property.video_url",
  },
  {
    operation: "uploads.complete",
    method: "POST",
    domain: "files",
    status: "agreed",
    note: "POST /uploads/complete { key, purpose } after the PUT succeeds",
  },
  { operation: "uploads.profileImage", method: "POST", domain: "files", status: "agreed", note: "presign purpose=avatar (public)" },
  { operation: "uploads.identityDocument", method: "POST", domain: "files", status: "agreed", note: "presign purpose=id_document (auth+ownership to read)" },
  { operation: "uploads.roommatePhoto", method: "POST", domain: "files", status: "agreed", note: "presign purpose=roommate_photo (public); URLs go on the listing images array" },
  { operation: "uploads.inspectionPhoto", method: "POST", domain: "files", status: "agreed", note: "presign purpose=inspection_photo (auth+ownership to read)" },
];

const byOperation = new Map(ENDPOINTS.map((e) => [e.operation, e]));

/** Look up a single operation's contract status. */
export function endpointStatus(operation: string): ContractStatus | undefined {
  return byOperation.get(operation)?.status;
}

/**
 * True only when every endpoint has been agreed.
 * Used by "backend connected" indicators — never faked to hide a gap.
 */
export function allEndpointsAgreed(): boolean {
  return ENDPOINTS.every((e) => e.status === "agreed");
}

/**
 * True when no endpoint has been agreed yet — i.e. the backend contract has
 * not started. Drives the development-only "not connected" notice.
 */
export function backendContractMissing(): boolean {
  return ENDPOINTS.every((e) => e.status !== "agreed");
}
