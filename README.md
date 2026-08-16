# Brielle's Pilates

A booking site for free Pilates classes at Fit House Port, Tel Aviv. Visitors pick an open time slot and reserve it with their name, phone, and email. Brielle manages the schedule from a hidden, password-protected page.

## One-time setup

### 1. Supabase (database)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run everything in [`supabase/schema.sql`](supabase/schema.sql).
3. Go to Project Settings → API and copy the **Project URL** and the **service_role** key (not the anon key — the app uses the service role key server-side only, since it never exposes it to the browser).

### 2. Resend (email)

1. Create a free account at [resend.com](https://resend.com).
2. Verify a sending domain or a single sender email under **Domains** (needed before you can send to arbitrary recipients).
3. Create an API key under **API Keys**.

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill in every value:

```bash
cp .env.example .env.local
```

- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — from step 1
- `RESEND_API_KEY` / `EMAIL_FROM` / `NOTIFY_EMAIL` — from step 2 (`NOTIFY_EMAIL` is Brielle's real inbox)
- `SITE_URL` — the deployed site's URL (use `http://localhost:3000` while developing locally)
- `ADMIN_LINK_TOKEN` — a long random string; generate with `openssl rand -hex 16`. This becomes part of Brielle's private URL: `/manage/<token>`. Share that full URL with her directly (e.g. over text) — it isn't linked from anywhere on the public site.
- `ADMIN_PASSWORD` — the password Brielle types on that page. Change it any time by updating this value and redeploying.
- `SESSION_SECRET` — generate with `openssl rand -base64 32`.
- `CRON_SECRET` — generate with `openssl rand -hex 16`. Authorizes the daily reminder-email job (see below); Vercel sends it automatically once the env var is set.

### 4. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. Brielle's dashboard is at `http://localhost:3000/manage/<ADMIN_LINK_TOKEN>`.

## Deploying

Push this repo to GitHub and import it into [Vercel](https://vercel.com/new). Add all the variables from `.env.local` as Environment Variables in the Vercel project settings (use the real `SITE_URL` once you know the deployed domain, e.g. `https://briellespilates.vercel.app`), then deploy. A custom domain can be attached later in Vercel's project settings with no code changes.

`vercel.json` already defines the daily reminder-email cron job — Vercel picks it up automatically on deploy, no dashboard configuration needed beyond setting `CRON_SECRET`. It runs at 6am UTC (roughly 8–9am Israel time); edit the `schedule` in `vercel.json` if you want a different time. Cron jobs only run on deployed environments, not `npm run dev`.

## How it's put together

- **Next.js 16** (App Router, Server Actions) + **Tailwind CSS v4** — see `AGENTS.md` for Next 16-specific notes (e.g. `proxy.ts` instead of `middleware.ts`).
- **Supabase** (Postgres) — all reads/writes go through server-only code using the service role key; the browser never talks to Supabase directly, so there's no anon-key exposure to reason about.
- **Resend** — sends Brielle a notification on every sign-up, and always emails the attendee their booking confirmation + cancel link.
- **iron-session** — a signed, httpOnly cookie for Brielle's admin session. No user accounts, no Supabase Auth — just her one shared password.
- `supabase/schema.sql` — includes a `book_class_slot` Postgres function that re-checks capacity under a row lock, so two people can't both grab the last spot in a race.
- Class slots have a nullable `price_agorot` column and bookings a nullable `payment_status` column, both unused today — left in place so a future paid-class feature doesn't require a schema migration.
- **Recurring classes** — the dashboard's "Add a recurring class" form bulk-creates one slot per week on a chosen weekday; each generated class is independent afterward (can be edited, closed, or deleted on its own).
- **Reminder emails** — `app/api/send-reminders/route.ts`, triggered daily by Vercel Cron, emails everyone booked into tomorrow's classes (once, tracked via `bookings.reminder_sent_at`).
- **Add to Calendar** — the confirmation page links to a Google Calendar quick-add and a downloadable `.ics` file (`lib/calendar.ts`) for Apple/Outlook.
- **Hebrew/English toggle** — `lib/i18n.ts` holds both dictionaries; the header's language button sets a cookie that flips `<html dir>` between `ltr`/`rtl`. Covers all public-facing pages; the admin dashboard stays English-only.
