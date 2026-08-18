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

**Neither app runs in Expo Go anymore** — both depend on
`@react-native-firebase`, a native module, since real OTP auth and push
notifications need it (see `PROGRESS.md`'s infra migration section). Local
JS work still uses `npm run customer` / `npm run worker` (or `npx expo
start`) for Metro/fast-refresh, but **actually running the app** needs a
custom EAS dev-client build installed on a real device — `eas build
--platform android --profile development` per app, then install the
resulting APK. Builds run in EAS's cloud, take ~10–20 min, and consume the
free-tier build-minutes quota, so don't trigger one for a change that only
needs a typecheck/bundle-export sanity check.

## Hard constraints — check before changing

- **Expo SDK is pinned to 54** across both apps (`expo@^54.0.0` in each
  `package.json`). Bumping it now also means checking `@react-native-firebase`
  compatibility with the new SDK, not just Expo Go (which no longer applies
  to this project — see "Running it" above).
- **`google-services.json` is gitignored and EAS Build only uploads
  git-tracked files.** Cloud builds get it from the `GOOGLE_SERVICES_JSON`
  EAS file-secret (`eas env:set development --name GOOGLE_SERVICES_JSON
  --type file ...`) via `app.config.js`'s
  `android.googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json'`
  fallback — don't convert either app back to static `app.json`, and don't
  assume a plain file reference is enough for a cloud build to find this file.
- **Both apps use `@react-native-firebase`'s modular API** (`getFirestore()`,
  `collection()`, `doc()`, `query()`, `where()`, `onSnapshot()`, etc. from
  `@react-native-firebase/firestore` / `/auth`) — same function names/shapes
  as the old web `firebase` SDK, so don't reach for the web SDK's syntax
  from memory; import source is the only thing that changed for existing
  code. The web `firebase` package is fully removed from this project.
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

## Memory and specs stay in the repo

`.claude/memory/` and `.claude/specs/` are git-tracked, on the owner's
explicit request — the goal is that a Claude.ai chat (or a teammate) can get
full project context from the repo alone, without needing this specific
Claude Code session as a go-between. In practice that means:

- After any meaningful change, decision, or piece of feedback, mirror it
  into the matching file(s) under `.claude/memory/` (this is in addition to,
  not instead of, this machine's own Claude Code auto-memory at
  `C:\Users\akash\.claude\projects\c--Projects-banana\memory\` — keep both
  in sync rather than picking one).
- Specs written by the `spec-writer` agent already land directly in
  `.claude/specs/` — nothing extra needed there.
- Commit (and push, unless the owner says otherwise for that specific
  change) memory/spec updates as part of the normal commit for the work
  they describe, rather than batching them up for later. This is standing
  authorization for pushing memory/spec-only or memory/spec-plus-code
  commits — it does not extend to force-pushes, history rewrites, or
  anything else covered by normal git-safety caution.

## Communication note

The user driving this project is hands-on but not backend/infra-fluent —
lead with a one-line plain-language "why" before technical steps (auth
flows, security rules, CLI tools), and prefer the simplest working path over
the more "correct" developer path when both get the job done at this stage.
