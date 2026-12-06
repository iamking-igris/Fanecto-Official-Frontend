# Store actions with no current UI caller — D4

**Decision D4:** keep all of them. Do not delete business logic merely because no
current UI calls it. This file records what each does and which should
eventually become an authoritative backend operation.

## Correction to the Phase 1 audit

The Phase 1 audit reported **11 never-called actions**. That number was wrong.
The detection pattern only matched selector-style calls (`s.action()`), so it
missed two other real call forms:

| Call form | Example | Missed by Phase 1? |
| --- | --- | --- |
| Selector | `useFanecto((s) => s.action)` | no — this is what it matched |
| `getState()` | `useFanecto.getState().action()` | **yes** |
| Internal | `get().action()` from another action | **yes** |

Re-verified exhaustively against all three forms. **Corrected result:**

- **4 of the 11 are actively used** and must not be described as unused
- **7 are genuinely uncalled** (0 external, 0 internal)

---

## Actually in use — correction (keep, no action needed)

| Action | Store line | Call sites | Form |
| --- | --- | --- | --- |
| `currentUser` | `:389` | **23 internal** (`get().currentUser()`) + 1 external — `inbox.tsx:1063` via `getState()` | current-user getter, used throughout |
| `markWelcomeSeen` | `:502` | 2 external — `inspector/dashboard.tsx:193,194` via `getState()` | onboarding skip |
| `startInspection` | `:1901` | 1 external — `inspector/inspections/$id.tsx:368` via `getState()` | inspector begins fieldwork |
| `startRefund` | `:1636` | **4 internal** — `store.ts:1263, 1395, 1634, 1858` | refund on decline / no-show / access-declined |

These four are **not** dead code. `startRefund` in particular is load-bearing:
it is the single refund path invoked from four different inspection exits.

---

## Genuinely uncalled — 7 actions (retained per D4)

| # | Action | Store line | What it does | Backend replacement? |
| --- | --- | --- | --- | --- |
| 1 | `dismissOnboardingCard` | `:516` | Sets `onboardingCardDismissed: true` on current user | Yes → `PATCH me` (per-user flag) |
| 2 | `scheduleInspection` | `:2616` | Sets `scheduledAt`, promotes status → `scheduled` unless `confirmed` | **Yes — high priority.** Inspection scheduling must be server-authoritative (slot conflict, 2h lead time) |
| 3 | `setInspectionStatus` | `:2625` | Sets `status` to **any** value with **no guard checks** | ⚠️ **Should NOT be ported as-is.** Unguarded status setter bypasses the entire state machine. Replace with specific guarded endpoints |
| 4 | `updateRoommateListing` | `:2742` | Generic `{...listing, ...patch}` merge | Yes → `PATCH` with server-side validation |
| 5 | `upsertAgreement` | `:2463` | Insert-or-replace by `id`, **no version check** | ⚠️ **Should NOT be ported as-is.** Agreements already carry optimistic-concurrency `version` (`store.ts:769, 2519, 2545`) that this bypasses. Replace with version-checked update |
| 6 | `addNotification` | `:2597` | Prepends a notification row | **Internal only by design** — notifications should be *emitted by the backend* on state change, never created by the client |
| 7 | `audit` | `:2601` | Appends an audit log row with `actorId = sessionUserId` | ⚠️ **Must NOT be ported as an API.** Client-written audit logs are worthless for forensics. The backend writes audit rows itself. Keep the *type*, delete the *action* at integration |

### Notes on `audit`

21 occurrences of the string `audit` exist outside the store — all are route
names (`/admin/audit-logs`), the `auditLogs` state slice, or a local variable in
`admin/index.tsx:28`. `grep -E "audit\("` across `src/` returns **zero** matches:
the action is never invoked.

---

## Summary for backend design

| Category | Count | Actions |
| --- | --- | --- |
| Keep — genuinely used | 4 | `currentUser`, `markWelcomeSeen`, `startInspection`, `startRefund` |
| Keep — uncalled, legitimate future API | 3 | `dismissOnboardingCard`, `scheduleInspection`, `updateRoommateListing` |
| Keep but **must not be ported as-is** | 3 | `setInspectionStatus`, `upsertAgreement`, `audit` |
| Keep — backend-authoritative by design | 1 | `addNotification` |

**No action was deleted.** Per D4 all 77 remain in `store.ts`.
