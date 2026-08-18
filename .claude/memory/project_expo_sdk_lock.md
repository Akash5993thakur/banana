---
name: project-expo-sdk-lock
description: "banana project is pinned to Expo SDK 54 because of the user's installed Expo Go client version"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5ff9c1b3-eacb-4eeb-8181-b1e6d65e2b98
  modified: 2026-07-18T16:58:02.509Z
---

The banana project's Expo SDK is locked to **54** (`expo@^54.0.0`), not the latest available SDK. Since the project became a monorepo (see [[project-banana-two-apps]]), this applies to both `apps/customer/package.json` and `apps/worker/package.json` — keep both in sync if this ever changes.

**Why:** The user's iPhone 13 has Expo Go client version 1017756, which only supports SDK 54. Apple's App Store review queue for Expo Go client updates has been running months behind the SDK release cycle (their SDK 55 client was still stuck in review as of May 2026, SDK 57 client was still in review as of July 2026) — so the installed Expo Go could not open projects built on SDK 56 or 57. Started the project on SDK 57 (npm's default latest), hit "Project is incompatible with this version of Expo Go" errors twice while trying 57 then 56, before downgrading to 54 which matched the phone exactly.

**How to apply:** Do NOT run a bare `npx expo install expo@latest` or `npx expo upgrade` on this project without first checking the Expo Go client's supported SDK on the user's phone (Expo Go app → profile/account icon → About → "Supported SDK"). If Expo Go on their phone has since auto-updated to a newer SDK, it's fine to move the project's SDK up to match — but always check the phone first, don't assume latest-is-best here.
