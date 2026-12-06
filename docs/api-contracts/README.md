# Fanecto — API contracts

Per-domain documentation of the operations the frontend needs from the FastAPI
backend.

## Status vocabulary

Every operation carries exactly one status. The frontend **never** behaves as
though an operation succeeded when its contract is not agreed and implemented.

| Status | Meaning |
| --- | --- |
| `agreed` | Contract confirmed with backend. Safe to write a service module against it. |
| `proposed` | Documented by us, awaiting backend confirmation. UI must not call it. |
| `not_agreed` | Required by the product, contract not started. |

## Rules

1. **No invented endpoints.** Do not invent URL paths, request fields, response
   shapes, status codes or auth mechanisms for an unagreed operation.
2. **No fake success.** Until an endpoint exists and is agreed, the UI shows an
   honest "not available yet" / "backend not connected" state. It must never
   display a fabricated success.
3. **Registry is the source of truth.** `src/api/contracts.ts` declares every
   operation with its status. Service modules in `src/api/services/` may only be
   created for operations whose status is `agreed`.
4. **Promotion requires confirmation.** Changing `not_agreed` → `agreed` means
   the FastAPI contract is confirmed and implemented. Never flip a status just
   to make a warning disappear.

## Files

| File | Domain |
| --- | --- |
| `auth.md` | Registration, login, session, password/email, profile, identity verification |
| `properties.md` | Listings CRUD, drafts, publish, availability, saved |
| `inspections.md` | Request → quote → pay → access → schedule → report → payout |
| `messaging.md` | Conversations, messages, unread, chat unlock |
| `roommates.md` | Listings, connections, ₦3,000 connection fee |
| `agreements.md` | Draft, negotiate, accept, activate |
| `payments.md` | Rent, payment requests, payouts, refunds, fee splits |
| `admin.md` | User/property moderation, verification queue, audit, suspensions |
| `notifications.md` | Notifications, reviews, reports, support tickets |
| `files.md` | Cloudflare R2 uploads via backend-issued authorised URLs |

## Development-only "not connected" notice

`backendContractMissing()` in `src/api/contracts.ts` returns `true` while no
operation has status `agreed`. The app shell uses this to render a clearly
labelled, development-only banner so an unconnected frontend is never mistaken
for a broken or integrated one.

Once the first contract is agreed, this helper will need to switch from
"no contract agreed" to a real connectivity probe against `VITE_API_BASE_URL`.
That change is deliberately deferred until a contract exists.
