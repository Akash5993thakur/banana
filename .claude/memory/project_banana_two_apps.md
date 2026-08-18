---
name: project-banana-two-apps
description: "banana is a monorepo with two separate Expo apps (customer, worker) sharing one Firebase backend"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5ff9c1b3-eacb-4eeb-8181-b1e6d65e2b98
  modified: 2026-07-18T18:06:42.911Z
---

banana split from a single app with a role-select screen into a monorepo with
two separate Expo apps, both on Expo SDK 54 (see [[project-expo-sdk-lock]]):

- `apps/customer` — customer-facing app, display name "banana", Firestore role `"customer"`
- `apps/worker` — worker-facing app, display name "banana Worker", Firestore role `"worker"`
- `packages/shared` (`@banana/shared`) — Firebase init, domain types, Firestore
  `userProfile` helpers, and a shared `useAuthState(expectedRole)` hook
- Root `package.json` uses npm workspaces (`apps/*`, `packages/*`); run each
  app via `npm run customer` / `npm run worker` from repo root, or `npx expo
  start` from inside the app folder. Each app needs its own `metro.config.js`
  (watchFolders + nodeModulesPaths pointed at the workspace root) or Metro
  can't resolve the hoisted deps / `@banana/shared` symlink.
- Each app needs its **own `.env`** (Expo loads `.env` relative to the cwd
  `expo start` runs in, not the repo root) — both apps' `.env` hold the same
  Firebase project values since it's one shared backend.

**Why:** User wanted the customer/worker split modeled like Uber vs. Uber
Driver — separate installs and App Store listings — rather than one app
branching on role at login.

**Known gotcha (fixed, but relevant for any future auth-related work):** both
apps share the same Firebase Auth project, so a customer's email/password also
"works" as valid credentials on the worker app's sign-in form, and vice versa.
The fix lives in `useAuthState(expectedRole)` (silently signs out + clears
state if the fetched Firestore profile's `role` doesn't match the app) and in
each app's `AuthContext.logIn()` (explicitly checks role right after sign-in
and throws a user-facing error like "This account is registered as a
customer. Please use the banana app instead." before signing back out). Any
new cross-app auth logic should preserve this role check — it's easy to
accidentally bypass by adding a new sign-in path that skips it.

**How to apply:** When building new features, decide upfront whether logic
belongs in `packages/shared` (identical across both apps — Firebase config,
types, Firestore CRUD) or must stay per-app (anything that branches on role,
like `signUp`'s profile shape). Native/platform packages
(`react-native-screens`, `@react-navigation/*`, `@react-native-async-storage/async-storage`)
are declared per-app, not in shared, since they need native autolinking per
app for future EAS builds.

**2026-07-18 update:** built out the first real feature on top of this
skeleton — categories + the core booking/matching/review flow, adapted from
`spec.md` (a full ServiceHub marketplace spec the user provided; see
[[project-banana-spec-progress]] for the full status-vs-spec breakdown, kept
live in the repo at `PROGRESS.md`). `packages/shared` grew: `categories.ts`,
`bookings.ts` (client-side matching), `reviews.ts`, plus a shared
`KeyboardDismissView` UI component (both apps had the same keyboard-covers-
submit-button bug on every form screen — fixed once in shared rather than
per-screen).
