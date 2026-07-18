# banana — build status vs spec.md

This tracks what's actually built against [`spec.md`](spec.md) (the ServiceHub
marketplace spec), where we deliberately deviated, and what's left. Update
this doc whenever a slice from spec.md gets built or a new scope decision
gets made — it's meant to stay current, not be a one-time snapshot.

## Stack decision (deviates from spec.md §8)

spec.md recommends Next.js web apps + PostgreSQL/Prisma + Node/Express,
explicitly noting the stack is "flexible." We kept the stack already built
and verified working on the user's physical iPhone 13 before spec.md existed:

- **React Native (Expo SDK 54)** for the customer and worker apps — mobile
  apps, not browser-based web apps. SDK is pinned to 54 to match the
  installed Expo Go client (bump only after checking Expo Go's supported SDK
  on-device first).
- **Firebase** (Auth + Firestore) instead of Postgres/Prisma/Express.
- No admin web app yet (see "Not built" below) — admin-only tasks (seeding
  categories) are done via a one-off Node script using the Firebase Admin SDK
  and a service account key, not a UI.

## Repo layout

npm-workspaces monorepo:
- `apps/customer` — customer-facing app (display name "banana")
- `apps/worker` — worker-facing app (display name "banana Worker")
- `packages/shared` (`@banana/shared`) — Firebase init, domain types,
  Firestore read/write helpers, and a couple of shared UI bits
  (`KeyboardDismissView`)
- `firestore.rules` / `firebase.json` / `.firebaserc` — deployed via the
  Firebase CLI (`firebase deploy --only firestore:rules`), not the console UI
- `scripts/seedCategoriesAdmin.mjs` — one-off category seed script (Admin SDK
  + service account key, bypasses Firestore rules entirely)

## Built so far

**Auth** (spec.md §3, §4 User entity)
- Email/password signup+login per app, each app fixes its own role
  (`customer` app always creates `role: 'customer'` profiles, same for
  worker). Cross-app role leakage is guarded: logging into the wrong app with
  a valid-but-wrong-role account is rejected with a clear error and signed
  back out (`useAuthState(expectedRole)` in `packages/shared/src/useAuthState.ts`).

**Categories** (spec.md §4 Category entity, flat only)
- `categories` Firestore collection, read-only from clients, seeded via
  `scripts/seedCategoriesAdmin.mjs`. 6 categories seeded: Electrician,
  Plumber, Carpenter, Painter, Home Cleaning, Appliance Repair.
- **Not built**: sub-services / `parent_category_id` nesting — flat list only.

**Customer booking flow** (spec.md §2 Customer flow, §5 Customer app screens)
- Categories tab → category detail (price/duration) → booking form
  (pincode + address + date/time) → creates a `Booking` doc and immediately
  runs client-side matching → My Bookings tab (live list + detail via
  Firestore `onSnapshot`) → star rating + comment once a booking reaches
  `completed`.
- **Not built**: payment at booking time, saved address book (address is
  free-text per booking, not reusable), cancellation UI.

**Worker flow** (spec.md §2 Worker flow, §5 Worker app screens)
- Profile tab: skills (checklist from `categories`), service pincodes
  (comma-separated), `isAvailable` toggle.
- Jobs tab: "New requests" (accept/decline), "My jobs" (start/complete),
  "Completed" (shows the customer's star rating + comment via
  `fetchReviewForBooking`).
- **Not built**: application/verification/background-check onboarding
  (any signed-up worker can immediately set skills and go available),
  weekly availability calendar (just the `isAvailable` boolean), earnings
  ledger, payout requests, additional-charge requests for scope changes.

**Matching** (spec.md §6, simplified)
- Client-side, not a Cloud Function: the customer's client queries eligible
  workers (`role == worker`, `skills array-contains categoryId`,
  `isAvailable == true`, then pincode filtered in JS — Firestore only allows
  one `array-contains` per query) and writes the top-ranked match onto the
  booking. Decline re-runs the same query excluding previously-declined
  workers, in one atomic write (see `packages/shared/src/bookings.ts`).
- Ranked by `avgRating` only (no load-balancing-by-current-bookings tiebreak
  from spec.md §6.2 — not implemented).
- **Not built**: 2–5 minute offer timeout + auto-cascade (spec.md §6.3) —
  worker can accept/decline at any time, no expiry. Server-side (Cloud
  Functions) matching, which would remove the current small
  race-condition/trust window where a worker's own client asserts the next
  assignee rather than a server verifying it.

**Reviews** (spec.md §4 Review entity)
- 1–5 stars + comment, created by the customer once a booking is
  `completed`, updates the worker's `avgRating`/`totalJobs` via
  read-modify-write (not a Cloud Function aggregate — fine at V1 volume, a
  known race condition at real scale).

## Not built at all (still fully in spec.md scope)

- **Admin web app** (spec.md §5 Admin screens) — worker approval queue,
  category/pricing CRUD UI, live booking oversight, disputes/refunds,
  revenue dashboard, admin user management. Currently zero admin UI exists;
  the one thing an admin would do (create categories) is a manual script.
- **Payments** (spec.md §3, §7) — no Stripe/Razorpay integration, no
  pay-on-booking, no commission split, no `Payment`/`Payout` entities.
- **Additional-charge / scope-change requests** (spec.md §3,
  `AdditionalChargeRequest` entity) — not implemented.
- **Notifications** (spec.md §3) — no email or push notifications for
  booking/status changes; the app only updates live while it's open via
  Firestore listeners.
- **Worker verification / background checks** — no `background_check_status`
  gating; any worker can go live immediately after signup.
- **Availability calendar** — no day/time-slot scheduling, just an
  available-now boolean.
- **Geo-radius matching** — pincode exact-match only, per spec.md's V1
  single-city decision, but even the pincode-list nuance is simplified to
  plain array membership.

## Known technical constraints for future work here

- Firestore disallows more than one `array-contains` filter per query —
  affects any future query needing to combine two array membership checks.
- The monorepo needs a custom `metro.config.js` per app (`watchFolders` +
  `nodeModulesPaths` pointed at the workspace root) for `@banana/shared` and
  hoisted deps to resolve — see either app's `metro.config.js` as the
  template for any new app added later (e.g. the admin web app, though that
  would likely be Next.js and not need this at all).
- Expo Go on the test device only supports one specific SDK at a time —
  check before bumping `expo` in either app's `package.json`.
