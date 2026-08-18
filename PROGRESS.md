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

## Infra migration: Expo Go → EAS dev builds + native Firebase (in progress)

New requirements (real OTP auth, real push notifications, in-app chat) all
need native modules that don't work in Expo Go — remote push was removed
from Expo Go on Android in SDK 53, and phone auth needs a native module
since the web Firebase SDK can't do phone verification without a browser
DOM. This forced a bigger shift than just those features:

- **Both apps registered as native Android apps in Firebase** (`com.banana.customer`,
  `com.banana.worker`), each with its own `google-services.json` — separate
  from the old Web app registration, which is now unused. iOS app
  registration is deferred (needs an Apple Developer Program membership,
  $99/year, to run a dev build on a real iPhone — the user's own device
  testing waits on that; the teammate's Android phone is the primary test
  target for now via a free sideloaded APK).
- **`packages/shared` and both apps fully migrated off the web `firebase`
  package onto `@react-native-firebase`** (`/app`, `/auth`, `/firestore`).
  This was a mechanical migration, not a rewrite — React Native Firebase
  v22+ adopted the same modular API shape as the web SDK (same `collection`/
  `doc`/`query`/`where`/`onSnapshot`/`getDocs`/`setDoc`/`updateDoc` names and
  signatures), so it was almost entirely import-source changes. `firebase.ts`
  got simpler: no more manual `initializeApp(config)` with
  `EXPO_PUBLIC_FIREBASE_*` env vars — the native module auto-configures from
  `google-services.json`.
- **EAS Build set up** (`eas.json` per app, a `development` build profile
  producing a sideloadable Android APK). Both apps converted from static
  `app.json` to `app.config.js` specifically so `android.googleServicesFile`
  can read an EAS file-type secret (`GOOGLE_SERVICES_JSON`, set via
  `eas env:set`) in cloud builds, since `google-services.json` itself is
  gitignored and EAS Build only uploads git-tracked files.
- Auth UX is **unchanged** in this phase — still email/password. This phase
  is deliberately scoped to "same behavior, new SDK/build stack underneath,"
  verified against the full existing feature set before layering OTP, push,
  and chat on top (see the roadmap below).

## Visual design system

Both apps use "Modernist" — a design system produced in a separate Claude
Design session (flat/architectural, Archivo font, red accent `#ec3013`, zero
border radius, strong 2px dividers). Tokens live in
`packages/shared/src/theme.ts` (translated from the handoff's CSS variables
into concrete RN values — React Native has no CSS custom properties), fonts
load via `packages/shared/src/useAppFonts.ts` (`@expo-google-fonts/archivo`),
icons are `lucide-react-native`. Both apps now have real mockups: customer
(4 screens: auth, home, pick-service, tracking) and worker (4 screens: home
dashboard, job request, active job, history) — both design handoffs are
zips the user provided directly, not stored in the repo.

## Repo layout

npm-workspaces monorepo:
- `apps/customer` — customer-facing app (display name "banana")
- `apps/worker` — worker-facing app (display name "banana Worker")
- `packages/shared` (`@banana/shared`) — Firebase init, domain types,
  Firestore read/write helpers, the design system tokens/fonts, and shared
  UI (`KeyboardDismissView`, `AuthScreen` — the combined login/signup screen
  used by both apps)
- `firestore.rules` / `firebase.json` / `.firebaserc` — deployed via the
  Firebase CLI (`firebase deploy --only firestore:rules`), not the console UI
- `scripts/seedAdmin.mjs` — one-off seed script for categories, services, and
  promo codes (Admin SDK + service account key, bypasses Firestore rules
  entirely; safe to re-run, fixed doc ids)
- Each app has `app.config.js` (not static `app.json` — needs to read
  `process.env.GOOGLE_SERVICES_JSON` for cloud builds), `eas.json` (EAS
  Build profiles), and a gitignored `google-services.json` (native Firebase
  Android config, downloaded from Firebase console or via
  `firebase apps:sdkconfig`)

## Built so far

**Auth** (spec.md §3, §4 User entity)
- Email/password signup+login per app, each app fixes its own role
  (`customer` app always creates `role: 'customer'` profiles, same for
  worker). Cross-app role leakage is guarded: logging into the wrong app with
  a valid-but-wrong-role account is rejected with a clear error and signed
  back out (`useAuthState(expectedRole)` in `packages/shared/src/useAuthState.ts`).

**Categories & services** (spec.md §4 Category entity, now with sub-services)
- `categories` Firestore collection (name/description/icon only — pricing
  moved to services) and a `services` collection (`categoryId`, name,
  `durationLabel` display string, price), both read-only from clients,
  seeded via `scripts/seedAdmin.mjs`. 6 categories × 3 services each.
- Bookings now reference a specific `serviceId`/`serviceName` (with
  `categoryId`/`categoryName` still denormalized alongside), not just a
  category — price comes from the chosen service.

**Saved addresses** (spec.md §4, `CustomerProfile.addresses[]`)
- `addresses` Firestore collection, customer-owned. Managed from the
  customer app's Profile tab (`AddressesScreen.tsx`) — add/delete a labeled
  address (label, address line, pincode). The booking form now picks from
  saved addresses instead of typing pincode/address fresh each time.

**Customer booking flow** (spec.md §2 Customer flow, §5 Customer app screens)
- Home tab: greeting, client-side search-filter over categories, a static
  promo banner (`promoCodes` collection, display-only — no discount math
  applied at booking time), categories grid, "Book again" (recent distinct
  workers from completed bookings, with a Rebook shortcut into that
  category).
- Category → service list (price/duration per service) → booking form
  (pick a saved address, a custom date-strip + time-slot grid — replaced
  `@react-native-community/datetimepicker` entirely, no native dependency
  needed for this anymore) → creates a `Booking` and runs client-side
  matching → My Bookings tab (live list + detail) → tracking screen (status
  timeline + assigned worker card with a **working call button** via
  `Linking.openURL('tel:...)`, no live map) → star rating + comment once
  completed.
- New Profile tab (the app previously had **no way to log out** once past
  auth — fixed as part of this pass) — name/email/phone, link to Addresses.
- **Not built**: payment at booking time, cancellation UI, promo code
  actually discounting the total (banner is informational only), live map
  tracking with GPS/ETA (deliberately deferred — see "Not built" below).

**Worker flow** (spec.md §2 Worker flow, §5 Worker app screens) — 4 tabs now
- **Home**: greeting, a prominent availability-toggle card, skills as tags
  (from `categories`), service pincodes, and a "Today" stats row (jobs
  done, earnings, rating) from `fetchWorkerStats`.
- **Jobs**: "New requests" and "My jobs" are now tappable rows (not inline
  buttons) that navigate to two new full-screen views: `JobRequestDetailScreen`
  (dark-themed, matches the mockup's "interrupt" treatment, Accept/Decline)
  and `ActiveJobScreen` (job details, a call button to the customer via
  `Linking.openURL('tel:...)`, a status checklist, one sticky action button
  that advances accepted → in_progress → completed).
- **History** (new): this-month earnings + average rating/job-count stats,
  list of completed jobs with customer name, relative date ("Yesterday", "N
  days ago"), price, and the customer's rating per job.
- **Profile**: trimmed down to just account info (name/email/phone) + logout
  now that skills/availability live on Home.
- `Booking` gained `completedAt` (set by `updateBookingStatus` when status
  becomes `'completed'`) specifically to make "today's"/"this month's"
  earnings possible — `createdAt` isn't a reliable proxy since a booking can
  be created one day and completed another.
- **Not built**: the mockup's job-request countdown timer (would need a
  server-side scheduler — same "no timeout-cascade" cut already documented
  under Matching below) and distance-to-customer (no geo/location data
  collected anywhere in this app); application/verification/background-check
  onboarding (any signed-up worker can immediately set skills and go
  available), weekly availability calendar (just the `isAvailable` boolean),
  payout requests, additional-charge requests for scope changes.

**Auth screen consolidation**
- Login and signup used to be separate screens/routes in each app; now a
  single `AuthScreen` (in `packages/shared/src/components/AuthScreen.tsx`,
  used by both apps) with a segmented toggle, matching the design mockup.
  Real authentication is still email/password — the mockup's phone-primary,
  OTP-capable design was **deliberately not built as real Phone/OTP auth**
  (see "Known technical constraints" below for why); phone number is
  collected as a plain profile field instead, and the mockup's "Email"/"OTP"
  quick-switch buttons are inert placeholders that show a "Coming soon" alert.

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
- **Real Phone/OTP authentication** — infra foundation in progress (see
  migration section above); email/password is still the actual auth
  mechanism until the OTP screen itself is built.
- **Push notifications** — infra foundation in progress; not yet wired to
  any actual notification-sending logic (needs this project's first Cloud
  Function).
- **In-app chat** — not started.
- **Broadcast-to-all-matching-workers "quick request" flow** (new dashboard
  search bar, ties into push + chat) — not started.
- **Live map tracking with GPS + ETA** — still out of scope entirely (no
  plan to build this soon); the tracking screen has a status timeline and
  worker card, no map, no location data collected from anyone.

### Roadmap for the above (sequenced, each phase device-build-verified before the next starts)
1. **Foundation** (in progress) — EAS dev builds + native Firebase apps +
   migrate off the web SDK, existing features unchanged in behavior.
2. **OTP auth** — replace `AuthScreen` with phone + SMS-code verification,
   no password fields.
3. **Push notifications** — `expo-notifications` device tokens + a Cloud
   Function calling Expo's Push API on new job requests.
4. **In-app chat** — new `messages` collection + chat UI in both apps.
5. **New dashboard flow** — location prompt, "what's your need" search,
   broadcast match to all eligible workers (not just the top-ranked one).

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
- **There's no Mac available**, so iOS dev-client builds need EAS's cloud
  build service rather than local Xcode — that part's fine (EAS Build can
  build iOS entirely in the cloud). The real blocker is that Apple requires
  a paid **Apple Developer Program membership ($99/year)** to sign a build
  for a real physical iPhone, which is why iOS native-module testing
  (OTP auth, push notifications) is deferred — Android has no equivalent
  cost (EAS produces a free, directly-sideloadable APK), so it's the
  primary test target for this work for now.
- **`google-services.json` / `GoogleService-Info.plist` are gitignored**
  (environment-specific, not committed) — EAS Build only uploads
  git-tracked files, so cloud builds read these via an EAS file-type
  environment variable (`GOOGLE_SERVICES_JSON`, set with `eas env:set`)
  instead, referenced from `app.config.js` with a local-file fallback for
  anyone building locally. Whoever sets up a new environment (a new
  teammate, a new machine) needs to either download their own
  `google-services.json` from Firebase console or has it already covered by
  the EAS secret if building via `eas build`.
- Expo Go itself is **no longer usable** for either app once
  `@react-native-firebase` is in the dependency tree — this only affects
  local dev-loop speed (EAS dev-client builds take real wall-clock time,
  ~10–20 min, and consume EAS's free-tier build-minutes quota), not any
  user-facing behavior.
