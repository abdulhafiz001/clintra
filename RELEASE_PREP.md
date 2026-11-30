# Clintra release prep

**Status:** ready for review, **not deployed**. This note is the handoff for the Phase 1–3 work plus the Phase 4 verification pass.

## What is in this release

- P0 correctness/security: shared slot validation, revalidated booking/reschedule/cancel, patient archive/restore/CSV, doctor invites with setup tokens, webhook signature hardening, safe auth callbacks, privacy/support pages, manage-booking links, reminder cron.
- P1/P2 completeness: central entitlements, recurring Paystack scaffolding, notifications CRUD, global search, tenant-safe AI slot suggestions, calendar navigation, canonical public profiles with DTOs/metadata, embedded chat, legacy redirects, blog, super-admin console, audit export, shared MongoDB rate limiting.
- No commits, pushes, or deploy commands were run.

## Required configuration

Set these in the deployment environment. Values are not stored in this repo.

### Core

| Variable | Purpose | Notes |
|---|---|---|
| `MONGODB_URI` | Database connection | Required. Indexes below must exist. |
| `AUTH_SECRET` | NextAuth signing | Required. |
| `NEXTAUTH_URL` / `AUTH_URL` | Canonical auth origin | Must match the deployed origin. |
| `AUTH_TRUST_HOST` | Proxy host trust | Set to `true` only behind a trusted proxy that sanitises `Host`. |
| `NEXT_PUBLIC_APP_URL` | Public app origin | Used for metadata, callback URL, and footer links. |
| `CRON_SECRET` | Protects reminder cron | Required for `/api/cron/appointment-reminders`. |
| `TRIAL_DURATION_DAYS` | Trial length | Optional; defaults are in code. |

### Email and messaging

`MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, `CONTACT_TO_EMAIL`, `TERMII_API_KEY`, `TERMII_SENDER_ID`.

### Storage and AI

`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`.

### Paystack

`PAYSTACK_SECRET_KEY`, `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`, `PAYSTACK_WEBHOOK_SECRET` (**required** — unsigned webhooks are rejected and a missing secret returns 503).

Recurring checkout activates per plan when its plan code exists:

- `PAYSTACK_PLAN_SOLO_MONTHLY`
- `PAYSTACK_PLAN_SOLO_YEARLY`
- `PAYSTACK_PLAN_CLINIC_STARTER_MONTHLY`
- `PAYSTACK_PLAN_CLINIC_GROWTH_MONTHLY`
- `PAYSTACK_PLAN_CLINIC_ENTERPRISE_MONTHLY`

If a plan code is absent, checkout falls back to the existing one-off transaction; it never sends an empty plan code to Paystack. `selectedPlanKey` from registration only prefills checkout — **paid access activates only through a signed webhook**.

### Public contact links

`NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_WHATSAPP_URL`. Missing values hide the link instead of rendering a dead placeholder.

## Database indexes / migrations

No destructive migration is required. Mongoose creates indexes on first connection in development; production should ensure these explicitly:

- `billingevents.eventId` — unique (webhook idempotency).
- `ratelimitbuckets.key` — unique; `ratelimitbuckets.resetAt` — TTL index (`expireAfterSeconds: 0`).
- `activitylogs.createdAt` — TTL index, `AUDIT_RETENTION_DAYS` (default 365).
- `appointments` slot uniqueness and tenant indexes from Phase 1.
- `patients` soft-delete indexes used by the archive/restore list.

Mongo loss is deliberately fail-open for rate limiting: booking keeps working with per-instance counters and the outage is logged.

## Verification evidence

| Check | Result |
|---|---|
| `bunx tsc --noEmit` | Clean |
| `bun test` | 27 pass, 0 fail |
| `bun run lint` | 6 errors / 21 warnings, down from 9 / 21; remaining errors are pre-existing in `ClinicLandingPageEditor`, `ClinicBookingExperience`, `DoctorBookingExperience`, `use-mobile`, and the two billing panels |
| `bun run build` | Success; 87 static pages generated |
| Production HTTP smoke | `/`, `/blog`, blog detail, `/privacy`, `/contact`, `/pricing` → 200; admin APIs → 401 unauthenticated; `/dashboard/billing/callback` → 307 to `/login`; legacy `/d/:slug` → 308 to `/doctor/:slug` |
| Webhook signature gate | With a configured secret: unsigned → 401, bad signature → 401, correctly signed malformed JSON → 400 |
| Webhook without secret | 503 fail-closed; no entitlement can be granted |

**Not verified:** real-browser rendering and interaction. This host is Windows and the Interceptor CLI is not installed (`interceptor not found on PATH`); the mandated macOS-only browser preflight cannot run here. Do not call any web-facing change browser-verified until that evidence is captured on a machine with Interceptor.

**Observed local-only issue:** the smoke server ran on port 3100 while `NEXT_PUBLIC_APP_URL` points at port 3000, so NextAuth logged `UntrustedHost`. The deployed release must set `AUTH_URL`/`NEXTAUTH_URL` to the real origin (and `AUTH_TRUST_HOST=true` only behind a trusted proxy) before signing in.

## Rollback posture

- **Nothing has been deployed.** The safe rollback is to deploy nothing.
- If a later deploy is approved and fails, roll back the release artefact and restore the previous environment values; all schema changes here are additive indexes, no data deletion beyond the configured audit/rate-limit TTLs.
- Do not weaken webhook verification, tenant scoping, CSP, or auth callbacks to roll back a symptom.

## Before go-live

1. Configure every required variable above and confirm the auth origin matches the public URL.
2. Ensure the indexes exist in production.
3. Configure at least one Paystack plan code and send a signed test webhook to confirm entitlement activation and receipt delivery.
4. Run the real-browser pass on an Interceptor-capable host at desktop and mobile widths.
5. Only then take an explicit deploy approval. No deploy or push is included in this handoff.
