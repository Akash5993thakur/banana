---
name: user-akash-background
description: "Akash is building banana as a hands-on product owner, not a backend/infra-fluent developer — explain the why before the how"
metadata: 
  node_type: memory
  type: user
  originSessionId: 5ff9c1b3-eacb-4eeb-8181-b1e6d65e2b98
  modified: 2026-07-18T18:07:22.159Z
---

Akash is driving the banana project's product direction and does real
on-device QA (tests the actual booking flow end-to-end on his iPhone, reports
specific bugs like a keyboard covering a Save button or a missing data
section — genuinely useful, concrete feedback, not vague "it's broken").

He is **not fluent in backend/infra concepts** — auth flows, security rules,
service accounts, and "why does this API call need a login" all needed
plain-language explanation during this project's setup, and technical jargon
without justification caused confusion multiple times (e.g. "why does
seeding need a customer account," "can't we just run a query," "so we're
creating an admin user" when neither was actually true). He asks direct,
skeptical questions when something doesn't make sense rather than nodding
along — treat those as genuine requests to re-explain more simply, not as
pushback to route around.

**How to apply:** When a task requires a technical concept he hasn't seen
before (a new auth mechanism, a security rule, a CLI tool), lead with a
one-line plain-language "why" before the steps. Prefer the simplest available
path over the more "correct" developer path when both get the job done for
this project's stage (e.g. manual Firebase console entry over a script, when
the script route keeps hitting friction). See [[feedback-avoid-credential-requests]]
for a related, more specific rule about credentials.
