---
name: feedback-avoid-credential-requests
description: "Don't ask Akash to paste account passwords into chat — find a credential-free path first"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 5ff9c1b3-eacb-4eeb-8181-b1e6d65e2b98
  modified: 2026-07-18T18:07:32.883Z
---

Don't ask for real account passwords/credentials in chat as a first resort.
During the categories-seeding task, the natural developer instinct was "just
sign in with an existing account to satisfy the security rule" — this took
several back-and-forth turns (Akash didn't want to paste a password, didn't
remember his test account's password, questioned why a login was even
needed) before landing on the actual right answer: a Firebase Admin SDK
service account key, which needs zero user credentials and bypasses the
security-rule problem entirely.

**Why:** he was visibly uncomfortable pasting a real password into the
conversation, and reasonably so — it's a bad habit to normalize even for a
solo/personal project. He eventually did paste one anyway when pushed, which
is exactly the failure mode to avoid causing again.

**How to apply:** for any one-off admin/scripting task on this project
(seeding data, running a privileged operation), default to the
credential-free path first — a service account key (see
[[reference-banana-infra]]) or direct console UI entry — rather than asking
for an existing account's password. Only fall back to "log in with an
account" if there's genuinely no admin-level alternative, and even then offer
to let the user run that specific command themselves in their own terminal
rather than typing the password into the chat.
