# banana — brief for planning discussions

Paste this into a Claude.ai conversation when you want to think through
product decisions or priorities away from the coding session. Bring whatever
you land on back to Claude Code — see "How to hand decisions back" below.

## What this is

banana is a two-sided home services marketplace (electrician, plumber,
cleaning, etc.) connecting customers who need work done with workers who do
it — modeled on Urban Company. Two separate mobile apps: one for customers,
one for workers. A third, admin, app is planned but not started.

## Actual tech stack (important — don't assume otherwise)

An earlier full spec (`spec.md` in the repo) recommended Next.js web apps +
PostgreSQL/Prisma + Node/Express. **That's not what got built.** The real
stack, chosen because it was already working and tested on a physical
iPhone before that spec existed:

- **React Native (Expo)** — two installed mobile apps, not browser-based web
  apps.
- **Firebase** (Auth + Firestore) — not Postgres/Prisma/Express.
- **npm-workspaces monorepo**: `apps/customer`, `apps/worker`, and a
  `packages/shared` package for code both apps need (Firebase config, data
  types, Firestore read/write helpers).

Any new proposal should assume this stack unless there's a deliberate reason
to reconsider it (e.g. a future admin app might reasonably be a Next.js web
app instead, since it doesn't need to be an installed mobile app).

## What's built and working (verified on-device)

- **Auth**: email/password signup+login, separate per app (a customer
  account can't accidentally log into the worker app or vice versa).
- **Categories**: a fixed list of bookable services (Electrician, Plumber,
  Carpenter, Painter, Home Cleaning, Appliance Repair), each with a price and
  duration.
- **Customer booking flow**: browse categories → pick one → fill in pincode,
  address, date/time → booking is created and automatically matched to an
  available worker → live status tracking → star rating + comment once done.
- **Worker flow**: set skills (from the category list) + service pincodes +
  an available/unavailable toggle → see incoming job requests → accept or
  decline → mark a job started, then completed → see past completed jobs
  with the customer's rating and comment.
- **Matching**: rule-based — filters workers by matching skill, matching
  pincode, and availability, ranked by rating. Runs on the customer's device
  at booking time (not a server), and again if a worker declines.

## Deliberately not built yet (by design, not oversight)

- **Payments** — no Stripe/Razorpay, no pay-on-booking, no commission split.
- **Admin app** — no worker approval queue, no category/pricing management
  UI, no dispute handling, no revenue dashboard. The one admin-ish task that
  exists (adding categories) is done manually, not through an app.
- **Worker verification** — anyone who signs up as a worker can immediately
  set skills and start receiving jobs; no ID/background-check gate.
- **Notifications** — no push or email notifications; the apps only update
  live while actually open.
- **Scope-change ("additional charge") requests** — a worker can't ask for
  more money mid-job if the work turns out bigger than expected.
- **Sub-services, availability calendars, geo-radius matching** — categories
  are flat (no sub-categories), worker availability is just an on/off
  toggle (no scheduling), matching is exact-pincode-match only.

## Simplifications worth knowing about if a discussion touches "is this
production-ready" or "will this scale"

- Matching happens on the customer's/worker's own device, not a server —
  fine for testing with a handful of accounts, but a real launch would want
  this moved server-side (Cloud Functions) to close a small trust/race-
  condition gap.
- Worker rating averages are recalculated by a simple read-then-write on
  each new review, not a proper atomic aggregate — fine at low volume.

## How to hand decisions back

When a planning discussion lands on something concrete (a new feature to
build, a priority order, a scope change), write it up as a short spec:
**what** to build, **why**, explicit **non-goals** for this pass, and any new
data the feature needs to track. Paste that spec into the Claude Code
session on this repo — it already has full context on the codebase and will
turn it into an implementation plan the same way it did for the categories/
booking flow. The repo's `PROGRESS.md` is the living source of truth for
what's actually built at any point; `spec.md` is the original full-scope
reference (not a current build target, since we deviated from its stack).
