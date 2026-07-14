# Gowf

React + Vite app for organizing golf rounds.

## Setup

1. Create a project at [supabase.com](https://supabase.com).
2. In the Supabase SQL editor, run `supabase/schema.sql` — it creates the
   `courses`, `rounds`, `guests`, and `comments` tables (with seed course
   data) and the RLS policies.
3. Copy `.env.example` to `.env` and fill in your project's URL and anon key
   (Project Settings → API).
4. `npm install && npm run dev`

## Notes

- There's no user auth yet, so RLS policies allow anyone with the anon key
  to read/write rounds, guests, and comments — the round link is the only
  access control, matching the app's original no-login model. Tighten this
  once real auth is added.
- `MyRoundsPage` currently lists every round in the database, not just ones
  you created, since there's nothing yet to scope "mine" by.
- Course `difficulty` is a 1–5 beginner-facing scale (see
  `DIFFICULTY_LABELS` in `src/data/courses.js`) instead of USGA slope/rating.
