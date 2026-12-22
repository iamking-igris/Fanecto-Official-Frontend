# Fanecto — Integration Audit

## Gap-fill (2026-12-17)

The frontend now uses these backend additions. The tables below are the 2026-12-03 baseline and are not rewritten line by line.

- `UserPublic` and `PATCH /api/v1/auth/me` include `bio`, `school`, `campus`, `area`, `city`, `inspector_fee_min`, `inspector_fee_max` (null clears), `created_at`, `identity_document_label`, and `identity_document_on_file`. Login email stays read-only.
- `POST /api/v1/auth/me/identity-verification` sends `document_label` and `document_object_key` after an `id_document` upload.
- `POST /api/v1/auth/password/change` with `{current_password, new_password}`.
- `POST /api/v1/messages/conversations/{id}/read`. Conversation list rows include the caller's `unread_count` and `last_read_at`.
- Roommate create and `PATCH /api/v1/roommates/listings/{id}` include `school`, `campus`, `preferred_area`, `housing_type`, `gender`, `age`, `occupation`, `level`, and `images` (public `roommate_photo` URLs, max 8). Status is `active`, `paused`, or `closed`. `creator_avatar_url` is shown on the card.
- `GET /api/v1/admin/audit-logs?limit=100` returns `{id, actor_id, action, target, reason, created_at}`.
- `GET /api/v1/roommates/listings` is public and active-only. `?mine=true` returns the caller's listings in every status for Pause / Resume / Close.
- Saved homes load from `GET /api/v1/properties/saved` when `/saved` opens. Support tickets are described as reaching the Fanecto support team.

**Date:** 2026-12-03
**Method:** Full independent inspection of both repositories (every route file, endpoint file, model, service, store slice, and integration doc), plus a live probe of the running backend (`/health`, `/ready`, `/docs`, OpenAPI schema) and its test suite.

**Repositories**

| Repo | State |
| --- | --- |
| Frontend `Fanecto-Frontend-Complete-Updated (1)` | git repo, branch `main`, **substantial uncommitted integration WIP preserved** (new `src/api/` layer, deleted `demo-switcher.tsx` + `mock-pay.tsx`, 34 modified files). Nothing committed or discarded by this audit. |
| Backend `fanecto-backend` | **not a git repo.** FastAPI MVP, 58 Python files, 40 API routes + `/health` + `/ready`. Local deps installed into the existing `.venv` (Python 3.13). Test suite: **7 passed**. |

**Backend baseline (verified live):** starts via `.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000`; `GET /health` → `{"status":"ok"}`; `GET /ready` → `{"status":"ready"}`; `/docs` → 200; OpenAPI lists **37 paths**; SQLite schema created at startup (`create_all`; `alembic/versions/` does not exist — zero migrations).

---

## Status vocabulary

| Status | Meaning |
| --- | --- |
| **READY** | Endpoint exists, contract matches what the frontend needs; wire it. |
| **PARTIALLY READY** | Endpoint exists but covers only part of the feature, or covers it with reduced fields/roles. |
| **NOT IMPLEMENTED** | No backend endpoint (and no honest substitute). |
| **BLOCKED BY CONFIGURATION** | Code path exists but cannot run without missing external credentials/setup. |
| **CONTRACT MISMATCH** | Both sides exist but request/response shapes disagree — needs a smallest-justified-change decision. |

---

## 0. Cross-cutting contract facts (both sides)

| Concern | Backend reality | Frontend expectation | Verdict |
| --- | --- | --- | --- |
| Auth transport | `Authorization: Bearer <JWT>` (HS256, 60 min, `type:"access"`), no cookies | `src/api/client.ts` sends Bearer from `session.ts` | ✅ compatible |
| Session restore | `GET /api/v1/auth/me` | `auth.session` op, login screen gated on it | ✅ compatible |
| Token refresh | **none** (config `REFRESH_TOKEN_DAYS` unused) | none implemented | ⚠️ re-auth on 401 after 60 min; document |
| Logout | **none** (stateless JWT) | client clears token | ⚠️ client-side only — acceptable, document |
| Success codes | **200 for every method** (no 201/204) | client parses any 2xx | ✅ compatible |
| Error envelope | app errors `{"error":{code,message,details}}`; pydantic 422 `{"detail":[…]}` | `errors.ts` maps by HTTP status, parses `detail` defensively (marked provisional) | ✅ compatible-by-status; envelope agreement still pending |
| CORS | `CORS_ORIGINS` (JSON array) / `FRONTEND_URL`, `allow_credentials=True` | browser calls from `http://localhost:8080` & `http://127.0.0.1:8080` | ✅ configured narrow in local `.env` (no wildcard) |
| Pagination | none — hard `limit` (50/100) | none | ✅ (note: no paging) |
| RBAC | `require_roles()` — **admin bypasses every role gate**; suspended account → 403 | role-aware nav + `RoleGate` | ✅ compatible; test admin bypass |
| Base path | `/api/v1` | `VITE_API_BASE_URL` = origin only; paths start `/…` — **client must prefix `/api/v1`** | ⚠️ service modules must include the prefix |

---

## A. Users and profiles

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Registration (5-role form: first/last name, email, phone, password) | create account + issue token | `POST /api/v1/auth/register` | public | 5 public roles (admin rejected 422) | form fields map 1:1 to `RegisterRequest` | **READY** | — | agree contract, wire service, enable form |
| Email/password login | verify + issue token | `POST /api/v1/auth/login` | public | any | `TokenResponse{access_token,user}` | **READY** | — | agree contract, wire service |
| Session restore on refresh | current-user read | `GET /api/v1/auth/me` | Bearer | any | `UserPublic` | **READY** | no refresh endpoint (60-min TTL) | restore on boot; on 401 → sign-in prompt |
| Logout | token is stateless; **no endpoint** | — | — | — | client must discard token | **PARTIALLY READY** | server-side invalidation | client-side sign-out only; document limitation |
| Google login (mandatory) | start + callback routes exist | `GET /api/v1/auth/google`, `GET /api/v1/auth/google/callback` | public | any | **callback always returns `ok:false` — never exchanges code, never issues token, never redirects**; `exchange_google_code()` exists but is unwired; `GOOGLE_*` unset | **BLOCKED BY CONFIGURATION** (+ incomplete callback code) | credentials; token issuance in callback; landing redirect | document exact env vars (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`); wire `exchange_google_code` → redirect to frontend with token; frontend implements start→redirect→callback→restore flow; never fake success |
| Profile view | `/me` returns id, email, role, display_name, account_status, verification_status, fanecto_verified | `GET /api/v1/auth/me` | Bearer | any | missing phone, first/last name, avatar, inspector profile fields | **CONTRACT MISMATCH** | `UserPublic` omits fields the profile UI shows | extend `UserPublic` (smallest change) or fetch subset; decide in integration |
| Profile editing | **no endpoint** | — | — | — | `updateCurrentUser` is local-only | **NOT IMPLEMENTED** | `PATCH /me` | show honest read-only state; propose minimal `PATCH /auth/me` |
| Account status display | `account_status` in `UserPublic`; suspended → 403 on every call | — | Bearer | — | ✅ | **READY** | — | surface 403 "Account suspended" in UI |
| Identity verification submit | `verification_status` column only; **no submit endpoint** (admin can set it) | admin: `POST /api/v1/admin/users/{id}/verification` | Bearer | admin | local `submitIdentityVerification` only | **NOT IMPLEMENTED** | seeker-facing submit + document upload | show pending/not-available state; uploads blocked until §Files |
| Email verification | column `email_verified_at` never written; no endpoint; email provider never called | — | — | — | forgot-password page admits "no mail" | **NOT IMPLEMENTED** | whole flow | honest state; document |
| Password reset | no endpoint, no token model | — | — | — | page is local-only | **NOT IMPLEMENTED** | whole flow | honest state; document |
| Role-aware navigation | role in token + `UserPublic` | — | — | 6 roles | frontend `NAV` complete for all 6 roles | **READY** (depends on session) | — | works once login/session wired |

## B. Properties

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Browse/list | list w/ `state`, `area`, `status`, `limit` | `GET /api/v1/properties` | public | any | basic filters only | **PARTIALLY READY** | keyword/price/bedrooms/sort/paging | wire list; keep frontend filters that server supports, degrade others honestly |
| Property details | by id | `GET /api/v1/properties/{id}` | public | any | **`PropertyPublic` omits description, address_line, bedrooms, bathrooms, amenities, images** — detail page needs them | **CONTRACT MISMATCH** | omitted fields; no image read | extend `PropertyPublic` (smallest justified change) — required for a usable detail page |
| Create listing (wizard) | create → `draft` | `POST /api/v1/properties` | Bearer | landlord, agent | `PropertyCreate` covers wizard core fields (agent listings get `owner_user_id = agent`, owner assignment later) | **READY** | amenities/images not accepted | wire wizard |
| Draft saving | create is the only write | — | — | — | `listingDraft` is local-only; no draft update | **PARTIALLY READY** | `PUT/PATCH` draft | create-on-save works; document no draft edit |
| Edit published listing | **no endpoint** | — | — | — | local `updatePropertyStatus` etc. | **NOT IMPLEMENTED** | `PATCH /properties/{id}` | needed by landlord/agent screens; propose minimal PATCH |
| Publish | publish + owner/agent check; blocks when `verification_status ∉ {verified, unverified}` | `POST /api/v1/properties/{id}/publish` | Bearer | landlord, agent, admin | comment admits "enforce when verification workflow live" — default `unverified` may publish today | **PARTIALLY READY** | verification workflow not live (see C) | wire; flag product-rule gap in report |
| Availability toggle | **no endpoint** | — | — | — | local-only | **NOT IMPLEMENTED** | availability field/endpoints | honest state or minimal endpoint later |
| Search/filter UI | partial query params | `GET /api/v1/properties?state&area` | public | any | — | **PARTIALLY READY** | rest of filter set | wire supported filters only |
| Save/favorite | idempotent add | `POST /api/v1/properties/{id}/save` | Bearer | student, seeker | returns `{saved:true}` | **READY** | — | wire |
| Saved list (page `/saved`) | table written, **never read** | — | — | — | frontend reads local `savedIds` | **NOT IMPLEMENTED** | `GET /saved` (or `?saved=true`) + unsave | propose minimal read + `DELETE` |
| Unsave | **no endpoint** | — | — | — | local toggle | **NOT IMPLEMENTED** | `DELETE` | propose |
| Landlord "my properties" | list returns `owner_user_id` (no filter) | `GET /api/v1/properties` | public | — | must filter client-side | **PARTIALLY READY** | `mine=true` / owner query | client-side filter now; propose server filter |
| Agent-assigned properties | `agent_user_id` in response | same | — | — | client-side filter | **PARTIALLY READY** | agent query | same |
| Archive/unpublish | **no endpoint** | — | — | — | — | **NOT IMPLEMENTED** | — | honest state |
| Property images (gallery) | `property_images` table exists, **zero endpoints** | — | — | — | wizard takes pasted URLs; Unsplash defaults still hardcoded | **NOT IMPLEMENTED** | write/read endpoints (depends on §Files) | block on upload pipeline fix |

## C. Property verification

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Submit for verification | `verification_status` column only | — | — | — | local `submitVerification` | **NOT IMPLEMENTED** | submit endpoint + document attach | honest pending state |
| Status display | on `PropertyPublic` | `GET /properties/{id}` | public | — | ✅ field exists | **READY** | — | display server value |
| Admin review queue / approve / reject | only **user** verification exists (different domain) | `POST /api/v1/admin/users/{id}/verification` | Bearer | admin | not property-level | **NOT IMPLEMENTED** | property queue + decision endpoints | document; publish guard already anticipates it |
| Verification history | no history model | — | — | — | — | **NOT IMPLEMENTED** | — | document |

## D. Inspections (primary workflow)

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Request inspection (seeker picks inspector) | idempotent open-request | `POST /api/v1/inspections/requests` | Bearer | student, seeker | `InspectionRequestCreate{property_id, inspector_id}` | **READY** | — | wire |
| My inspections list | role-scoped list (seeker/inspector/admin; **landlord/agent → `[]`**) | `GET /api/v1/inspections/mine` | Bearer | any | landlord/agent pages need their property's inspections → must fetch by id | **PARTIALLY READY** | landlord/agent list | wire for seeker/inspector/admin; handle landlord via detail fetch |
| Inspector assignment | seeker chooses at request; no reassignment | — | — | — | — | **PARTIALLY READY** | admin reassign | document |
| Quote create (inspector) | supersedes open quotes, moves inspection → `payment_pending` | `POST /api/v1/inspections/quotes` | Bearer | inspector (assigned only) | `InspectionQuoteCreate` w/ fee fields, ≥₦1,000 | **READY** | — | wire |
| Quote review (customer sees quote) | **no GET for quotes anywhere**; `InspectionPublic` carries no quote id | — | — | — | **customer cannot obtain `quote_id` needed by respond/pay** | **CONTRACT MISMATCH** | quote read | **critical:** add `GET /inspections/{id}/quote` or embed latest quote in `InspectionPublic` — blocks whole workflow |
| Accept/decline quote | guarded respond | `POST /api/v1/inspections/quotes/{id}/respond` | Bearer | student, seeker (inspection seeker) | `action: accept\|decline` | **READY** (blocked by row above) | — | wire after quote-read fix |
| Pay quote | mock provider create+verify → `captured`, unlocks chat, creates conversation | `POST /api/v1/inspections/quotes/{id}/pay` | Bearer | student, seeker | returns authoritative `{payment_id,status,…}`; 409 if not capturable | **READY** (payment provider = mock until `PAYMENT_*` set → **BLOCKED BY CONFIGURATION** for real money) | real provider | wire; success shown **only** from backend response |
| Landlord/agent access decision (approve/decline/suggest time) | guarded decision; decline auto-creates refund + `payment=refunded` | `POST /api/v1/inspections/{id}/access` | Bearer | landlord, agent, admin (property manager) | `AccessDecisionRequest` | **READY** | list of authorizations; revoke | wire |
| Scheduling | `scheduled_at` set at quote creation / suggest_time; **no standalone reschedule; `scheduled` status never set** | — | — | — | — | **PARTIALLY READY** | confirm/reschedule endpoint | document; use quote `scheduled_at` |
| Report submit (inspector) | requires access approved; one per inspection → `report_ready`, payout `eligible` | `POST /api/v1/inspections/{id}/report` | Bearer | inspector (assigned) | body is arbitrary dict ✅ (frontend structured report fits) | **READY** | draft-save endpoint (409 on second submit — draft semantics differ) | wire final submit; keep drafts local |
| Report retrieval | **no GET** | — | — | — | seeker report view has no data source | **NOT IMPLEMENTED** | `GET /inspections/{id}/report` | propose minimal GET (required by task domain D) |
| Cancellation | columns exist, never written; no endpoint | — | — | — | local `cancelInspection` | **NOT IMPLEMENTED** | cancel + refund rules | honest state |
| Refund status | refund row auto-created on access decline; **not in any response** | — | — | — | `FundsStatusBanner` needs `refundStatus` | **CONTRACT MISMATCH** | expose `refund_status` on `InspectionPublic` (+ refund endpoints) | smallest change: add field to schema |
| Rating | `client_rating` columns unused | — | — | — | local `rateInspection` | **NOT IMPLEMENTED** | — | honest state |

## E. Inspector management

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Application (bio/fees/areas) | columns exist (`inspector_bio`, `_service_areas`, `_fee_min/max`), no write endpoint | — | — | — | onboarding is local-only | **NOT IMPLEMENTED** | profile endpoint | honest state |
| Admin verification / activation | two admin actions, audit-logged | `POST /api/v1/admin/users/{id}/verification`, `POST /api/v1/admin/inspectors/{id}/activate` | Bearer | admin | ✅ | **READY** | `UserPublic` omits `inspector_activated` (inspector can't see own state) | wire; add field to `UserPublic` (smallest change) |
| Training records | none (and task says do not invent policy) | — | — | — | — | **NOT IMPLEMENTED** | — | document as out of scope |
| Assessment records | none | — | — | — | — | **NOT IMPLEMENTED** | — | document |
| Availability | `availability_status` column unused | — | — | — | `saveInspectorAvailability` local | **NOT IMPLEMENTED** | — | honest state |
| Assigned inspections | role-scoped list | `GET /api/v1/inspections/mine` | Bearer | inspector | ✅ | **READY** | — | wire |
| Earnings | payment history is **payer-scoped** (inspector is never payer) | — | — | — | dashboard shows "Demo figures" | **NOT IMPLEMENTED** | earnings read endpoint | honest state; remove demo figures |
| Payout status / requests | `payout_accounts` table, **zero endpoints** | — | — | — | entire payouts page labelled demo | **NOT IMPLEMENTED** | account + request endpoints | honest state; keep page but no fake actions |

## F. Payments

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Inspection quote payment | create→verify→capture (mock) | `POST /api/v1/inspections/quotes/{id}/pay` | Bearer | student, seeker | authoritative result in response | **READY** (real provider → **BLOCKED BY CONFIGURATION**) | client verify/poll endpoint (not needed while capture is synchronous) | wire; only backend response may show success |
| Rent payment | tenant pays request | `POST /api/v1/payments/rent-requests/{id}/pay` | Bearer | student, seeker (addressee) | 409 unless `awaiting_payment` | **READY** (mock provider) | — | wire |
| Roommate connection payment (₦3,000) | charged **inline** in connect | `POST /api/v1/roommates/listings/{id}/connect` | Bearer | student, seeker | payment+connection created together; **`paid` does not imply accepted** ✅ | **READY** (mock provider) | separate retry/pending state | wire; keep accept/reject independent |
| Transaction history | payer-scoped list | `GET /api/v1/payments/history` | Bearer | any | ✅ | **READY** | single-payment GET | wire |
| Payment status detail | none | — | — | — | — | **NOT IMPLEMENTED** | — | use history/list responses |
| Refund requests (user-initiated) | only auto-refund on access decline | — | — | — | refund cards local | **PARTIALLY READY** | request endpoint; status exposure (see D) | honest state |
| Payout requests | none | — | — | — | demo buttons | **NOT IMPLEMENTED** | — | honest state; remove demo actions |
| Webhook | exists; **mock path mutates nothing** | `POST /api/v1/payments/webhook` | public | — | n/a to frontend | **PARTIALLY READY** | real provider signature verify (`# TODO` in code) | document; not frontend-facing |
| Fee display (5% added to rent, 20% deducted from inspection payout, ₦3,000) | server computes `fanecto_fee`, `fanecto_share`, `inspector_share` | in responses | — | — | frontend may preview only | **READY** | — | never compute final amounts client-side |

## G. Rent

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Create rent obligation (landlord bills tenant) | create w/ 5% fee computed server-side | `POST /api/v1/payments/rent-requests` | Bearer | landlord, agent (property manager) | `RentRequestCreate` (dates as strings) | **READY** | — | wire |
| My rent requests (both sides) | payer **or** recipient list | `GET /api/v1/payments/rent-requests` | Bearer | any | ✅ | **READY** | — | wire |
| Pay obligation (tenant) | see F | `POST /api/v1/payments/rent-requests/{id}/pay` | Bearer | student, seeker | ✅ | **READY** | — | wire |
| Payment history / schedules | flat `Payment` history only | `GET /api/v1/payments/history` | Bearer | any | no recurring schedule model | **PARTIALLY READY** | schedules/records | display from requests + history |

## H. Roommates

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Browse listings | active-only list, no filters, public | `GET /api/v1/roommates/listings` | public | any | `ListingOut` omits description/preferences/images | **PARTIALLY READY** | filters; full fields; single-GET | wire; extend `ListingOut` for detail page |
| Create listing (w/ photo) | create | `POST /api/v1/roommates/listings` | Bearer | student, seeker | accepts `amenities_json`, `gender_preference`, `move_in_date` (strings) | **READY** (image upload → §Files) | image persistence | wire; fix upload pipeline |
| Discovery filters | none server-side | — | — | — | frontend filters client-side | **PARTIALLY READY** | query params | client-side over fetched list |
| Connect (charges ₦3,000) | inline charge + connection `pending, paid=true, chat_unlocked=false` | `POST /api/v1/roommates/listings/{id}/connect` | Bearer | student, seeker | 409 duplicate/not-captured | **READY** | — | wire |
| Accept / reject | owner decides, requires `paid` | `POST /api/v1/roommates/connections/{id}/decide` | Bearer | listing creator | `{accept: bool}`; accept → creates conversation | **READY** | — | wire |
| Connection payment status | in `ConnectionOut`, but **no GET for connections** | — | — | — | cannot poll later | **PARTIALLY READY** | `GET` connections | propose minimal GET |
| Listing edit/close | `status` never changes; no endpoint | — | — | — | local `setRoommateListingStatus` | **NOT IMPLEMENTED** | — | honest state |

## I. Messaging

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Conversation list | list w/ context + entity ids + `restricted` | `GET /api/v1/messages/conversations` | Bearer | participant | **no participants, last message, timestamps, unread** — inbox expects richer rows | **CONTRACT MISMATCH** | conversation metadata | extend `ConversationOut` (smallest change) |
| Message history | asc, limit 50 | `GET /api/v1/messages/conversations/{id}` | Bearer | participant only (403 otherwise) ✅ | `MessageOut{id,body,kind,created_at}` (no attachments) | **READY** | paging | wire |
| Send message | gated: inspection chat after payment; roommate chat after paid+accepted | `POST /api/v1/messages/conversations/{id}` | Bearer | participant + gates | 403 with friendly gate messages ✅ | **READY** | attachments | wire; surface gate 403s as banners |
| Start conversation | created implicitly by inspection pay / roommate accept | — | — | — | no manual start | **PARTIALLY READY** | — | use implicit creation |
| Read status / mark read / unread count | `last_read_at` never read or written | — | — | — | `markConversationRead` local | **NOT IMPLEMENTED** | all | honest state (badge shows nothing) |
| Attachments / voice | `kind="text"` only; presign purpose exists but unused | — | — | — | blob URLs locally | **NOT IMPLEMENTED** | send/read attachments | honest state; block blob persistence |

## J. Agreements

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Draft / propose / accept / reject / end / list / detail (full UI exists) | **`agent_agreements` model only — zero endpoints** | — | — | — | all local store actions | **NOT IMPLEMENTED** | entire domain (7 ops) | show honest "not available" states; document as top backend gap |

## K. Notifications

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Notification list | list (limit 100) | `GET /api/v1/notifications` | Bearer | any | shape matches `NotificationOut` | **PARTIALLY READY** | **rows are never created anywhere in backend** → always empty | wire list + honest empty state; document generation gap |
| Mark all read | yes | `POST /api/v1/notifications/read-all` | Bearer | any | `{ok:true}` | **READY** | — | wire |
| Mark single read | none | — | — | — | local | **NOT IMPLEMENTED** | — | honest state |
| Preferences | none | — | — | — | toggles local | **NOT IMPLEMENTED** | — | keep local UI, label accordingly |
| Unread badge | derivable from list `read` field | `GET /notifications` | Bearer | any | ✅ | **READY** (client-derived) | — | compute unread from list |

## L. Reviews and reports

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Create review / eligibility / list | `reviews` table only | — | — | — | local `submitReview` | **NOT IMPLEMENTED** | all | honest state |
| User reports / listing reports | none | — | — | — | local `fileReport` | **NOT IMPLEMENTED** | all | honest state |
| Moderation (hide/resolve) | none | — | — | — | admin pages local | **NOT IMPLEMENTED** | all | honest state |

## M. Support

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Create ticket | create (always `status=submitted`) | `POST /api/v1/support/tickets` | Bearer | any | `TicketCreate` (category free-form) | **READY** | — | wire; drop "simulated ticket" copy |
| My tickets | own rows only (**admins see only their own**) | `GET /api/v1/support/tickets` | Bearer | any | ✅ | **READY** | detail GET, replies, status updates, admin view | wire list; honest states for the rest |

## N. Administration

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dashboard stats | 4 integer counts | `GET /api/v1/admin/stats` | Bearer | admin | frontend also renders reports/suspensions/audit slices (now empty) | **PARTIALLY READY** | richer analytics | wire counts; empty states elsewhere |
| User list | 100 rows | `GET /api/v1/admin/users` | Bearer | admin | ✅ | **READY** | — | wire |
| Suspend / restore | `active\|suspended\|restricted` + reason, audit-logged | `POST /api/v1/admin/users/{id}/status` | Bearer | admin | 403 "Invalid status" for bad value (not 422) | **READY** | — | wire (suspensions page maps to this) |
| User verification queue | set any verification string; inspector→verified also activates | `POST /api/v1/admin/users/{id}/verification` | Bearer | admin | free-form string, no enum | **PARTIALLY READY** | validation of allowed values | wire; constrain client input |
| Inspector activation | activate + audit | `POST /api/v1/admin/inspectors/{id}/activate` | Bearer | admin | ✅ | **READY** | — | wire |
| Property moderation / verification queue | none (see C) | — | — | — | pages read empty store | **NOT IMPLEMENTED** | — | honest state |
| All inspections | admin sees all via mine | `GET /api/v1/inspections/mine` | Bearer | admin | ✅ | **READY** | — | wire |
| Payments overview / refunds / payouts console | none (entire page is a demo simulator) | — | — | — | local `advanceRefund/advancePayout/settlePayment` | **NOT IMPLEMENTED** | all | **remove simulation console**; honest empty state |
| Reports / reviews moderation | none | — | — | — | local | **NOT IMPLEMENTED** | — | honest state |
| Support management | none (admin sees own tickets only) | — | — | — | — | **NOT IMPLEMENTED** | — | honest state |
| Platform settings | fee constants are env config, read-only | — | — | — | settings page shows locked constants (matches server values ✅) | **PARTIALLY READY** | runtime settings API | display-only, cite server truth |
| Audit logs | table written by 3 admin actions, **no read endpoint** | — | — | — | client `audit` action never called; page empty | **NOT IMPLEMENTED** | `GET /admin/audit-logs` | propose minimal read endpoint (server-authoritative logs) |

## Files / uploads

| Frontend feature | Backend capability | Endpoint | Auth | Role | Compatibility | Status | Missing functionality | Recommended next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Get upload slot | presign (purpose free-form; local provider) | `POST /api/v1/uploads/presign` | Bearer | any | returns `upload_url` + `headers` + optional `public_url` | **CONTRACT MISMATCH** | **`upload_url` → `POST /api/v1/uploads/local/{key}` route does not exist; `public_url` → `/media/{key}` static mount does not exist** — round-trip impossible | **add the missing local upload route + file serving** (smallest backend fix; required for Phase 6) |
| Property images / avatar / ID doc / inspection photos / chat attachments | purposes documented, not validated; `public_url` only for `property_image`,`avatar` | same | Bearer | — | no endpoint ever stores `object_key` onto a property/avatar/message | **NOT IMPLEMENTED** | association endpoints | after pipeline fix, add minimal association (e.g. include image URLs on create/patch) |
| Private/authorized download | `create_download_url()` exists, unused | — | — | — | — | **NOT IMPLEMENTED** | download route | propose for `id_document` etc. |
| Cloudflare R2 | factory **always returns LocalStorageProvider** (R2 is placeholder code) | — | — | — | needs `R2_*` env | **BLOCKED BY CONFIGURATION** | real R2 provider implementation | document env vars; local provider is the local-dev path |

---

## Summary counts (integration status per feature row)

| Status | Count (approx.) | Highlights |
| --- | --- | --- |
| READY | ~25 | auth register/login/me, property create/publish/save, inspection request/quote/pay/access/report, roommate connect/decide, rent request/pay, payments history, messaging read/send, notifications list/read-all, support create/list, admin users/status/verification/activate/inspections |
| PARTIALLY READY | ~20 | property list/filters/mine, saved (write-only), inspections landlord list/scheduling/refund display, earnings none→(not impl), rent history, roommates filters/connection GET, messaging metadata, notifications (never generated), admin stats/verification/settings |
| NOT IMPLEMENTED | ~35 | **agreements (all)**, property edit/archive/images/verification, report retrieval, cancellation, inspector profile/availability/earnings/payouts, reviews, reports/moderation, support replies, audit-log read, read receipts, email verification, password reset, profile edit, single mark-read |
| BLOCKED BY CONFIGURATION | 3 | Google OAuth credentials (callback code also incomplete), real payment provider, Cloudflare R2 |
| CONTRACT MISMATCH | 5 | `PropertyPublic` fields, `UserPublic` fields (+`inspector_activated`), quote read (blocker), `ConversationOut` metadata, `InspectionPublic.refund_status` + upload URLs |

---

## Top blockers to a real end-to-end product flow

1. **Quote read gap** — customer cannot obtain `quote_id`; accept/decline/pay unreachable. (Inspect → quote → pay is the flagship workflow.)
2. **Upload pipeline dead ends** — presign returns URLs for routes that don't exist; no file serving; no `object_key` association.
3. **Google OAuth callback never issues a session** + no credentials configured.
4. **No `PATCH /properties/{id}`** — edit workflows (a core domain) have nothing to call.
5. **Agreements domain absent** — full frontend UI with zero backend.
6. **Notifications never generated server-side** — list endpoint works but will always be empty.

## Configuration requirements (documented, not secret)

| Area | Variables | Local status |
| --- | --- | --- |
| Backend core | `SESSION_SECRET`, `DATABASE_URL`, `FRONTEND_URL`, `CORS_ORIGINS` (JSON array!) | set in git-ignored `.env` (SQLite, narrow CORS) |
| Google OAuth | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` (default `http://localhost:8000/api/v1/auth/google/callback`) | **unset → login button must show honest "not configured" state** |
| Payments | `PAYMENT_PROVIDER`, `PAYMENT_SECRET_KEY`, `PAYMENT_PUBLIC_KEY`, `PAYMENT_WEBHOOK_SECRET` | unset → **mock provider** (server-authoritative capture; document clearly) |
| R2 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_*`, `R2_ENDPOINT_URL` | unset → local storage (currently the only implemented provider) |
| Email | `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM` | unset → console provider (never invoked by any flow today) |
| Frontend | `VITE_API_BASE_URL` (public) | set to `http://localhost:8000` in git-ignored `.env` |

## Recommended integration order (after this audit)

1. Central client completion (multipart upload support) + `src/api/services/` modules per agreed contract → promote `contracts.ts` statuses honestly.
2. Auth (register/login/session/logout + role-aware nav) → Google start/callback flow with honest not-configured state.
3. Properties (list/get/create/publish/save) + minimal backend gap-fill (`PropertyPublic` fields, saved read, `PATCH`).
4. Inspections (full chain) + quote-read fix + `refund_status` exposure.
5. Roommates + payments/rent + messaging + notifications + support (wire existing).
6. Uploads (backend route fix first, then components).
7. Demo-removal sweep (see frontend audit: production-visible "(demo)" copy, `fanecto-demo-v3` domain persistence, Unsplash defaults, simulation consoles).
8. Honest NOT IMPLEMENTED states everywhere else (agreements, reviews, payouts, audit logs, read receipts…).
9. Loading/empty/error states (currently **zero skeletons and zero rendered error states** anywhere).
10. Security matrix + E2E browser workflows + final report.
