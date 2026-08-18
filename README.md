# banana

A two-sided home services marketplace (customer ↔ worker), modeled on Urban
Company. Two React Native (Expo) mobile apps sharing one Firebase backend.

**Start here, in order:**
1. This file — environment setup, running the apps.
2. [`PROGRESS.md`](PROGRESS.md) — what's actually built vs. [`spec.md`](spec.md)
   (the original full spec), every deliberate scope cut and why. Read this
   before proposing a new feature — it may already be a documented,
   intentional gap rather than an oversight.
3. [`AGENTS.md`](AGENTS.md) — hard technical constraints to check before
   changing things (Expo SDK pinning, Firestore query limits, monorepo
   config). If you're using Claude Code, this loads automatically every
   session via `CLAUDE.md`.
4. [`.claude/memory/`](.claude/memory/) — working notes on decisions,
   feedback, and project context, kept current in the repo so a fresh
   Claude.ai chat (or a teammate) can get full context without needing this
   specific coding session.

## Prerequisites

- Node.js 20+ and npm
- A physical **Android** phone — this project no longer runs in Expo Go (it
  depends on `@react-native-firebase`, a native module), so testing needs a
  custom EAS dev-client build installed directly on a device. Android is
  the practical option: builds are a free, directly-sideloadable APK. iOS
  dev builds need a paid Apple Developer Program membership ($99/year) to
  run on a real iPhone, so iOS testing is on hold for this project until
  that's worth it.
- A free [expo.dev](https://expo.dev) account, and the EAS CLI:
  `npm install -g eas-cli`, then `eas login`.
- Access to the `banana-db7cd` Firebase project (ask to be added as a
  project member in the Firebase console), the `banana-app` Expo account
  (ask to be invited), and this GitHub repo (ask to be added as a
  collaborator).

## Setup

```bash
git clone https://github.com/Akash5993thakur/banana.git
cd banana
npm install
```

This is an npm-workspaces monorepo — one `npm install` at the root installs
everything for `apps/customer`, `apps/worker`, and `packages/shared`.

**Firebase native config**: each app needs its own `google-services.json`
(gitignored, not in the repo — it's environment/app-specific, downloaded
per Android app registration). Once you have Firebase console access:
1. Firebase console → `banana-db7cd` → ⚙️ Project settings → scroll to
   "Your apps" → find the Android app (`com.banana.customer` or
   `com.banana.worker`) → download `google-services.json`.
2. Place it at `apps/customer/google-services.json` /
   `apps/worker/google-services.json` respectively.

If you're building via `eas build` (not running locally), this file is
already available to the cloud build as an EAS file-secret
(`GOOGLE_SERVICES_JSON`) — see `AGENTS.md` for how that's wired up.

## Running the apps

Local Metro/fast-refresh for JS changes:
```bash
npm run customer   # starts the customer app's dev server on port 8081
npm run worker      # in a second terminal, or: npx expo start --port 8082 (from apps/worker)
```

But **actually launching the app** needs your own dev-client build
installed first (one-time per app, rebuild only when native dependencies
change):
```bash
cd apps/customer && eas build --platform android --profile development
# repeat for apps/worker
```
This builds in EAS's cloud (~10–20 min, no local Android Studio needed).
When it finishes, download and install the resulting APK on your Android
phone (EAS prints a QR code / link). Once installed, that dev-client app
connects to your local Metro server the same way Expo Go used to — open it,
point it at your computer's LAN IP and the right port.

## Seeding reference data (categories, services, promo codes)

The `categories`/`services`/`promoCodes` Firestore collections are
read-only from both apps — they're seeded once via an admin script, not
created through any UI (there's no admin app yet, see `PROGRESS.md`).

```bash
node scripts/seedAdmin.mjs <path-to-your-firebase-service-account-key.json>
```

Generate your own key: Firebase console → ⚙️ Project settings → Service
accounts → **Generate new private key**. Keep it out of git (already
covered by `.gitignore`'s `*firebase-adminsdk*.json` pattern) — don't reuse
someone else's key file.

## Deploying Firestore rules

```bash
firebase login       # once, opens a browser
firebase deploy --only firestore:rules
```

`firebase.json` / `.firebaserc` in the repo already point at the right
project — no extra setup needed beyond logging in.
