# Ledger — Habit Tracker

Multi-user habit tracker. Each person creates an account, adds their own habits,
and checks off days on a monthly grid. Built with Next.js + Supabase (Postgres + Auth).

## 1. Create your database (Supabase — free)

1. Go to https://supabase.com → New project.
2. Once it's created, open **SQL Editor** → New query.
3. Paste the contents of `supabase/schema.sql` and run it. This creates the
   `habits` and `habit_logs` tables and locks them down so each user only
   sees their own rows (Row Level Security).
4. Go to **Project Settings → API**. Copy the `Project URL` and the `anon public` key.

## 2. Run it locally

```bash
npm install
cp .env.local.example .env.local
# paste your Supabase URL + anon key into .env.local
npm run dev
```

Open http://localhost:3000, click "New entry" to create an account, confirm
via the email Supabase sends, sign in, and start adding habits.

## 3. Put it live on the internet (Vercel — free)

1. Push this folder to a GitHub repo.
2. Go to https://vercel.com → New Project → import that repo.
3. In the project's Environment Variables, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (same values as your `.env.local`)
4. Deploy. Vercel gives you a live `https://your-app.vercel.app` URL immediately.
5. Optional: attach your own domain in Vercel → Settings → Domains.

That's it — it's a real, live, multi-user website at that point. Anyone who
visits can sign up and get their own private habit ledger.

## How it works

- **Auth** — Supabase Auth handles sign-up/sign-in (email + password) and
  issues each user a secure session. No custom auth code needed.
- **Data model** — `habits` (one row per habit a user is tracking) and
  `habit_logs` (one row per day a habit was completed). Row Level Security
  policies mean the database itself enforces that user A can never see or
  edit user B's habits, even if there were a bug in the frontend.
- **Grid + streaks** — computed client-side from the logs for the current
  month (`lib/dates.ts`), so no extra backend logic is needed.

## Extending it

- Add a `notes` text column to `habit_logs` for daily journaling per habit.
- Add a weekly/monthly summary chart (e.g. with `recharts`).
- Add habit categories or colors.
- Swap email/password auth for Google/GitHub OAuth (a Supabase Auth setting,
  no code changes required in this app beyond adding a button).
