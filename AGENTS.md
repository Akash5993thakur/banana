# banana

Home services marketplace (customer ↔ worker), built against
[`spec.md`](spec.md). **Read [`PROGRESS.md`](PROGRESS.md) first** — it tracks
what's actually built vs. spec.md, every deliberate scope cut and why, and
what's still unbuilt. Don't re-propose something already listed there as
intentionally deferred without flagging it as a scope change.

## Structure

npm-workspaces monorepo:
- `apps/customer` — customer app (display name "banana")
- `apps/worker` — worker app (display name "banana Worker")
- `packages/shared` (`@banana/shared`) — Firebase init, domain types,
  Firestore helpers, design tokens (`theme.ts`, `useAppFonts.ts`), and
  shared UI (`KeyboardDismissView`, `AuthScreen`). Anything identical across
  both apps belongs here; anything that branches on role stays per-app.
- `firestore.rules` / `firebase.json` / `.firebaserc` — deploy via
  `firebase deploy --only firestore:rules` (Firebase CLI is installed and
  authenticated locally), not by pasting into the console.
- `scripts/seedAdmin.mjs` — one-off admin script (categories, services,
  promo codes) using a Firebase Admin SDK service account key (gitignored,
  `*firebase-adminsdk*.json`) to bypass Firestore rules. Use this pattern
  for any future one-off admin task — **never ask the user for an app
  account password** to satisfy a security rule; a service account is the
  credential-free way to do it.

## Visual design

Both apps use the "Modernist" design system (tokens in
`packages/shared/src/theme.ts` — flat, zero border radius, Archivo font, red
accent). Use `colors`/`spacing`/`fontFamily` from `@banana/shared` in any
new screen rather than hardcoding hex values or picking a different look.

## Running it

`npm run customer` / `npm run worker` from repo root (or `npx expo start`
inside either app folder). Both can run simultaneously on different ports
(`--port 8082` for the second one) since there's one physical test device
that switches between them.

## Hard constraints — check before changing

- **Expo SDK is pinned to 54** across both apps (`expo@^54.0.0` in each
  `package.json`). This matches the installed Expo Go client on the test
  iPhone, which only supports one specific SDK at a time. Before bumping it,
  check Expo Go's supported SDK on-device (profile icon → About → "Supported
  SDK") — do not assume latest-is-best.
- **Firestore allows at most one `array-contains` filter per query.** Worker
  matching in `packages/shared/src/bookings.ts` filters `skills` server-side
  and `servicePincodes` client-side for exactly this reason — any new query
  needing two array-membership checks will hit the same limit.
- **Any new Expo app added to this monorepo needs its own `metro.config.js`**
  (`watchFolders` + `nodeModulesPaths` pointed at the workspace root) or
  Metro won't resolve `@banana/shared` / hoisted deps. Copy an existing app's
  `metro.config.js` as the template.
- **Every form screen should use `KeyboardDismissView`** from
  `@banana/shared` (wraps content so the keyboard doesn't cover a
  submit button, and tapping outside dismisses it) — this was a real bug
  hit on every text-input screen before the fix; don't reintroduce a bare
  `<View>` form without it.

## Communication note

The user driving this project is hands-on but not backend/infra-fluent —
lead with a one-line plain-language "why" before technical steps (auth
flows, security rules, CLI tools), and prefer the simplest working path over
the more "correct" developer path when both get the job done at this stage.
