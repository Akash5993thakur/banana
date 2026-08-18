---
name: project-banana-spec-progress
description: "banana is being built against a full ServiceHub marketplace spec (spec.md); PROGRESS.md tracks what's built vs deferred"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5ff9c1b3-eacb-4eeb-8181-b1e6d65e2b98
  modified: 2026-07-18T18:06:54.945Z
---

The user handed over a full marketplace build spec (`spec.md` in the repo —
ServiceHub: customer/worker/admin apps, matching, payments, admin panel,
payouts). Two scope decisions were confirmed before building anything against
it:

1. **Keep the existing stack** (React Native/Expo + Firebase — see
   [[project-banana-two-apps]]) instead of spec.md's literal recommendation
   (Next.js web + Postgres/Prisma), since spec.md itself says the stack is
   flexible and the RN/Firebase stack was already working and verified on the
   user's phone.
2. **Build categories + the core booking flow first** — no payments, no admin
   app yet. Admin-only tasks (seeding categories) are done via a one-off
   script instead of building a third app.

**Why this memory exists separately from reading the code:** the interesting
part isn't the implementation (that's in `PROGRESS.md`, updated as scope
changes) — it's that every deviation from spec.md was a deliberate, explicit
scope cut agreed with the user, not silently missing functionality. Before
suggesting "let's add X," check `PROGRESS.md`'s "Not built" section first —
it lists what's intentionally deferred and why, so as not to re-litigate
decisions already made.

**How to apply:** `PROGRESS.md` is meant to be kept current, not a one-time
snapshot — update it in the same session whenever a new slice of spec.md gets
built or a new scope decision is made, the same way this session did.
