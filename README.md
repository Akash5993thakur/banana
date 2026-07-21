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
4. [`HANDOFF.md`](HANDOFF.md) — a portable project brief meant to be pasted
   into a fresh Claude.ai chat for product/planning discussions away from a
   coding session.

## Prerequisites

- Node.js 20+ and npm
- A physical iOS or Android phone with the **Expo Go** app installed (App
  Store / Play Store) — this project runs via Expo Go, no native build
  tooling (Xcode/Android Studio) required for day-to-day development.
- Access to the `banana-db7cd` Firebase project (ask to be added as a
  project member in the Firebase console) and this GitHub repo (ask to be
  added as a collaborator).

## Setup

```bash
git clone https://github.com/Akash5993thakur/banana.git
cd banana
npm install
```

This is an npm-workspaces monorepo — one `npm install` at the root installs
everything for `apps/customer`, `apps/worker`, and `packages/shared`.

**Firebase config**: each app needs its own `.env` (gitignored, not in the
repo). Once you have Firebase console access:
1. Firebase console → `banana-db7cd` → ⚙️ Project settings → scroll to
   "Your apps" → the registered Web app → copy its config values.
2. Copy the template and fill it in for **both** apps:
   ```bash
   cp apps/customer/.env.example apps/customer/.env
   cp apps/worker/.env.example apps/worker/.env
   ```
   Same six values in both files — it's one shared backend.

## Running the apps

```bash
npm run customer   # starts the customer app on port 8081
npm run worker      # in a second terminal, or: npx expo start --port 8082 (from apps/worker)
```

On your phone: open **Expo Go**, tap **Enter URL manually** (or open
**Safari/Chrome** and type the URL directly — the OS will offer to open it
in Expo Go), and enter `exp://<your-computer's-LAN-IP>:8081` (or `:8082` for
the worker app). Your computer and phone need to be on the same Wi-Fi
network. Find your LAN IP with `ipconfig` (Windows) — look for the
`IPv4 Address` under your active adapter.

**Android note**: this has so far only been tested on iOS (iPhone). The
Expo Go flow is identical on Android, but there's been no on-device
verification there yet — a full walkthrough of both apps on Android is a
good first task to catch anything iOS may have masked. Also check your
installed Expo Go app's supported SDK version (its profile/account tab)
against this project's pinned SDK — see the note in `AGENTS.md`.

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
