# Clintra manual test plan

Use this after `bun run dev` is running at `http://localhost:3000`. Test at **1440px desktop** and **390px mobile** widths. Record any deviation from the expected result.

## 1. Public marketing surfaces

| Step | URL / action | Expected result |
|---|---|---|
| 1 | `/` | Page loads; hero, steps, features, clinic/doctor cards, public-page preview, pricing, testimonials, FAQ, new **Practice notes** section, and final CTA all render without overlap. |
| 2 | `/blog` | Three article cards render. Click one. |
| 3 | `/blog/reduce-no-shows-with-simple-reminders` | Article opens with breadcrumb, title, body, and “Back to blog”. Breadcrumb should be a rounded translucent pill with the current page highlighted in teal. |
| 4 | `/pricing` | Plans render. Clicking a plan CTA lands on `?planKey=...` on the relevant register page. |
| 5 | `/privacy`, `/contact`, `/features` | Each page loads with the improved breadcrumb bar. |
| 6 | Resize to 390px | No horizontal scroll; breadcrumb wraps cleanly; cards stack. |

## 2. Registration and sign-in

| Step | Action | Expected result |
|---|---|---|
| 1 | `/register/clinic` from a clinic plan CTA | Form loads; no password field for doctor invites; plan selection is prefilled but **no paid entitlement is active**. |
| 2 | `/register/doctor` from a solo plan CTA | Same safe behavior for solo doctors. |
| 3 | Submit a duplicate email | Generic error; no indication of which field exists (no account enumeration). |
| 4 | `/login` with correct credentials | Redirects to the correct role dashboard. |
| 5 | `/login` with `callbackUrl=https://evil.com` | Redirects to the role dashboard, not the external site. |
| 6 | `/forgot-password`, `/reset-password/[token]`, `/set-password/[token]` | Each flow loads; invalid/expired tokens fail safely. |

## 3. Public booking and manage flow

Prerequisite: a seeded clinic/doctor slug with availability.

| Step | Action | Expected result |
|---|---|---|
| 1 | `/clinic/[slug]` and `/doctor/[slug]` | Public profile shows safe data only; metadata title/description present; book CTA works. |
| 2 | `/c/[slug]`, `/d/[slug]`, `/c/[slug]/book`, `/d/[slug]/book` | 308 redirect to `/clinic/[slug]` or `/doctor/[slug]`. |
| 3 | `/clinic/[slug]/book` / `/doctor/[slug]/book` | Booking drawer opens; choosing a slot shows duration/fee; invalid or blocked slots are rejected. |
| 4 | Complete a booking | Confirmation includes a private manage-booking link. |
| 5 | Open the manage link | You can reschedule or cancel without logging in; other patients’ details are not visible. |
| 6 | `/embed/chat/[slug]` in an iframe from another origin | Chat assistant loads; FAQ fallback works without an AI key. |

## 4. Dashboard controls

| Step | Action | Expected result |
|---|---|---|
| 1 | Press `Ctrl+K` | Global search opens; typing 2+ characters returns scoped results; no cross-tenant records. |
| 2 | Notification bell | Open, mark all read, mark one read, delete one, follow a link; badge count updates. |
| 3 | `/dashboard/clinic/calendar` and `/dashboard/doctor/calendar` | Previous/next/today and day/week/list controls work; clicking a day drills into appointments. |
| 4 | `/dashboard/clinic/analytics` / `/dashboard/doctor/analytics` | Paid plan shows charts; trial/unpaid shows the upgrade screen, never raw data. |
| 5 | `/dashboard/clinic/doctors` | Doctor invite creates a setup link and does **not** display a password. Adding beyond seat limit is blocked with an upgrade message. |
| 6 | Patients page | Archive a patient, toggle “include archived”, restore the patient, export CSV. Archived records are not deleted. |
| 7 | `/dashboard/activity` | Shows only scoped activity. |

## 5. Billing and entitlements

| Step | Action | Expected result |
|---|---|---|
| 1 | `/dashboard/clinic/billing` or `/dashboard/doctor/billing` | Current plan/trial status is visible; upgrading starts Paystack checkout. |
| 2 | Paystack test checkout (if keys are configured) | Redirects to `/dashboard/billing/callback`, then back to billing. |
| 3 | Wait for a signed test webhook | Plan/expiry activates; receipt email arrives; replaying the same event does not extend the plan twice. |
| 4 | WITHOUT a signed webhook | Plan must **not** become active. This is the most important billing check. |
| 5 | With an expired/suspended account | Analytics, AI scheduling, and extra doctor seats are blocked. |

## 6. Platform utilities

| Step | Action | Expected result |
|---|---|---|
| 1 | `/api/admin/overview` while logged out | 401. Super-admin only. |
| 2 | `/dashboard/admin` as super-admin | Counts and recent activity render; “Export audit CSV” downloads a CSV. |
| 3 | Open the CSV in a spreadsheet | Cells starting with `=`, `+`, `-`, `@` are neutralised, not executed. |
| 4 | Rate-limit a form (e.g. contact) by sending >5 requests in 15 minutes | 429 with `Retry-After`; normal users still work. |
| 5 | Footer links | Real contact links appear only when configured; no dead `#` links. |

## 7. Report format

For each failure, note:

- URL and viewport width.
- Steps to reproduce.
- Expected vs actual.
- Console error or network status, if any.
- Screenshot name.

Do not report “works” from a 200 response alone — a page can return 200 and still be visually broken.
