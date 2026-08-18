---
name: reference-banana-infra
description: "Where banana's external infra lives — GitHub repo, Firebase project, and locally-authenticated CLI tooling"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 5ff9c1b3-eacb-4eeb-8181-b1e6d65e2b98
  modified: 2026-07-18T18:07:04.517Z
---

- **GitHub repo:** https://github.com/Akash5993thakur/banana (public), owner `Akash5993thakur`. `gh` CLI is installed and authenticated on this machine.
- **Firebase project:** `banana-db7cd` (console: https://console.firebase.google.com/project/banana-db7cd). Auth (email/password) + Firestore, on the Blaze plan (billing linked, budget alert recommended but check it was actually created).
- **Firebase CLI:** installed globally and authenticated (`firebase login` was completed interactively by the user). Firestore rules are deployed from the repo via `firebase deploy --only firestore:rules` (config in `firebase.json` / `.firebaserc`) — no need to paste rules into the console manually anymore.
- **Firebase Admin SDK service account key:** a service account JSON key exists locally at the repo root (gitignored via `*firebase-adminsdk*.json` in `.gitignore`) for admin-only scripts like `scripts/seedCategoriesAdmin.mjs` that need to bypass Firestore security rules. Never ask the user for their app login password for this kind of task — use the service account instead.
