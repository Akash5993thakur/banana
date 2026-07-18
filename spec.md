# ServiceHub — Home Services Marketplace Spec

A two-sided marketplace connecting customers who need home/personal services with vetted service professionals ("workers"), modeled on Urban Company's operating model. This document is written to be handed directly to Claude Code as a build spec.

## 1. Product Summary

ServiceHub lets a customer browse service categories (cleaning, repair, salon/beauty, appliance service, etc.), book a professional for a specific date/time and address, pay in-app, and rate the job afterward. Workers apply to join, get verified, manage their own availability, accept or quote on jobs, and get paid out after the platform takes a commission. An admin panel manages categories, pricing, worker verification, disputes, and payouts.

Three user roles: **Customer**, **Worker**, **Admin** — delivered as three separate applications sharing one backend/API:

1. **Customer app** — booking, payments, tracking, reviews.
2. **Worker app** — job offers, availability, job execution, earnings. Worker login only; no admin access from this app.
3. **Admin web app** — a fully separate web application (own login, own URL) for the company's internal team: worker approval, category/pricing management, live booking oversight, revenue/commission reporting, disputes, and user management. Not reachable from or bundled with the worker app.

## 2. Core Flows

**Customer:** sign up → browse categories → pick a service + sub-service (fixed price shown upfront) → choose date/time/address → get matched with an available worker → confirm booking → pay the fixed price at booking time → track worker/job status → (if worker requests extra scope) approve/reject additional charge and pay the difference → service completed → rate & review → view booking history/invoices (base + any additional charges).

**Worker:** apply → submit ID + background-check docs + skill category → admin verifies → set weekly availability & service area (single city, pincode-based for V1) → receive job offers matching skill/availability/location → accept or decline within a timeout → navigate to customer → mark job started → if actual work exceeds the booked scope, submit an additional-charge request with reason (and optional photo) and wait for customer approval → mark job completed → get paid out (minus commission, on base + any approved additional charges) → view earnings dashboard & ratings.

**Admin:** review/approve worker applications → manage service categories & base pricing → monitor live bookings → handle cancellations/disputes/refunds → view commission revenue & worker payouts → suspend/ban users or workers → manage reviews/flagged content.

## 3. Feature Scope

**V1 (MVP)**
- Auth (email/phone + OTP or password) for Customer, Worker, Admin, with role-based access.
- Customer: category browsing, service detail with fixed pricing, address book, booking creation, booking status tracking, in-app payment, cancellation, rating & review after completion, booking history.
- Worker: application/onboarding form, admin-gated verification status, availability calendar, service-area setting, incoming job requests with accept/decline, job status updates, earnings ledger, payout requests.
- Matching: rule-based auto-assignment (nearest available worker with matching skill and free time slot); fallback to a manual "browse workers" list if no auto-match.
- Payments: card/UPI/wallet via a payment gateway (Stripe or Razorpay), commission split calculated automatically (e.g., 80% worker / 20% platform). Customer pays the fixed category price at booking time (pay-on-booking).
- Scope-change charges: if a job turns out to be bigger than the fixed-price scope, the worker can submit an additional-charge request (amount + reason + optional photo) from the job screen. Customer approves or rejects in-app; on approval the extra amount is charged immediately via the saved payment method and added to the booking total. Commission split applies to the additional charge too.
- Notifications: email + push/in-app for booking confirmed, worker assigned, job started/completed, payment receipt.
- Admin panel: category/pricing CRUD, worker approval queue, booking oversight, basic revenue dashboard, dispute/refund handling.
- Ratings & reviews: 1–5 stars + comment, visible on worker profile, rolling average.

**Phase 2 (explicitly out of scope for V1, list for context)**
- In-app chat between customer and worker.
- Dynamic/surge pricing and quote-based (non-fixed) pricing negotiation.
- Worker training/certification modules and "professional kit" sales.
- Subscription/membership plans for repeat customers.
- Multi-language and multi-city expansion tooling.
- Live worker GPS tracking on a map.
- Referral programs.

## 4. Data Model (entities & key fields)

- **User** — id, name, email, phone, password_hash/OTP, role (customer/worker/admin), created_at.
- **CustomerProfile** — user_id, addresses[], payment_methods[].
- **WorkerProfile** — user_id, categories[] (skills), bio, id_document_url, background_check_status (pending/approved/rejected), service_area (pincode list or geo-radius), avg_rating, total_jobs, payout_account_info, status (active/suspended).
- **Category** — id, name, description, icon, parent_category_id (for sub-services), base_price, duration_estimate.
- **Availability** — worker_id, day_of_week/date, start_time, end_time, is_recurring.
- **Booking** — id, customer_id, worker_id (nullable until matched), category_id, address, scheduled_at, status (requested/matched/confirmed/in_progress/completed/cancelled/disputed), base_price, additional_charges_total, price (base + approved additional charges), created_at.
- **Payment** — id, booking_id, type (base/additional_charge), amount, platform_commission, worker_payout, gateway_txn_id, status (pending/paid/refunded), paid_at.
- **AdditionalChargeRequest** — id, booking_id, worker_id, amount, reason, photo_url (optional), status (pending/approved/rejected), created_at, resolved_at.
- **Review** — id, booking_id, customer_id, worker_id, rating, comment, created_at.
- **Notification** — id, user_id, type, payload, read_at, created_at.
- **Payout** — id, worker_id, amount, period_start, period_end, status (pending/processed), processed_at.

## 5. Key Screens (per app)

**Customer app:** Home (categories), Category detail, Booking flow (address → time → confirm), Order tracking, Additional-charge approval prompt, Order history, Profile/addresses/payments, Rate & review modal.

**Worker app:** Login (worker-only, no admin path), Onboarding/application form, Dashboard (today's jobs), Job request (accept/decline), Job detail (navigate, mark started/completed, submit additional-charge request), Availability & service-area settings, Earnings & payouts, Profile & ratings. This app never exposes admin data or an admin login option.

**Admin web app (separate app, separate login/URL):** Admin login, Worker approval queue (review docs, approve/reject), Category & pricing management, Live bookings table (all cities/areas covered), Disputes/refunds queue, Additional-charge requests oversight, Revenue dashboard (gross bookings, commission earned, worker payouts, refunds — company-wide financials), Worker directory & performance (ratings, job counts, suspensions), Customer/user management, Admin user & role management (for internal staff).

## 6. Matching Logic (V1, rule-based)

1. Filter workers by: matches requested category, service area includes customer address, availability covers requested time slot, status = active.
2. Rank by: highest rating, then fewest current bookings that day (load balancing), then proximity if geo-data available.
3. Send job offer to top-ranked worker with a 2–5 minute accept window; on timeout/decline, offer to next-ranked worker.
4. If no worker accepts within N attempts, mark booking "unmatched" and surface to customer to pick a time or to admin to manually assign.

## 7. Non-Functional Requirements

- Role-based access control enforced server-side on every endpoint.
- Payments must use a PCI-compliant gateway (Stripe/Razorpay) — never store raw card data.
- All booking/payment state transitions logged for audit and dispute resolution.
- Mobile-responsive web UI at minimum; should not block a future native app sharing the same API.
- Background checks/ID documents stored securely (encrypted at rest or via signed URLs to private storage).

## 8. Recommended Tech Stack

(Flexible — Claude Code can substitute equivalents, but this is a coherent, well-supported default.)

**Architecture:** one shared backend/API serving three separate frontends — Customer app, Worker app, and Admin web app. Each frontend has its own codebase (or at minimum its own deployable, independently routed app) and its own login; the API enforces role-based access per token so a worker token can never reach admin endpoints and vice versa.

- Customer app & Worker app: Next.js (React) + TypeScript + Tailwind CSS (responsive web to start; same API can back a future React Native app).
- Admin web app: a separate Next.js (or plain React + Vite) project, deployed at its own URL (e.g. `admin.servicehub.com`), with admin-only auth — not linked from or bundled with the worker app.
- Backend: Node.js/Express (or Next.js API routes reused across all three frontends), TypeScript.
- Database: PostgreSQL via Prisma ORM.
- Auth: role-scoped JWT (customer/worker/admin claims); OTP for customer/worker, email+password (with optional 2FA) for admin.
- Payments: Stripe (or Razorpay for India-first).
- Notifications: Email via Resend/SendGrid; push via Firebase Cloud Messaging or web push.
- File storage: S3-compatible bucket for ID docs/photos.
- Hosting: Vercel for the three frontends (as separate projects) + a managed Postgres (Neon/Supabase/RDS) + shared API service.

## 9. API Surface (indicative)

`POST /auth/signup`, `POST /auth/login`, `GET /categories`, `POST /bookings`, `GET /bookings/:id`, `PATCH /bookings/:id/status`, `POST /bookings/:id/pay`, `POST /bookings/:id/review`, `GET /workers/:id`, `PATCH /workers/:id/availability`, `POST /workers/apply`, `PATCH /admin/workers/:id/approve`, `GET /admin/bookings`, `POST /admin/categories`.

## 10. Confirmed Decisions (V1)

- **Pricing:** fixed price per category, shown upfront at booking. Workers can request additional charges mid-job if actual work exceeds scope; customer must approve before the extra amount is charged (see §3 and the `AdditionalChargeRequest` entity in §4).
- **Geography:** single-city launch. Worker service area and matching use pincode lists rather than multi-city or wide geo-radius logic.
- **Payment timing:** pay-on-booking — the base fixed price is charged when the customer confirms the booking, not after service completion. Any approved additional charges are charged separately, at approval time.
