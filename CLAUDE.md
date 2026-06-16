# SleepSync

A dynamic sleep coach built specifically for shift workers. It takes a rotating
shift schedule, estimates where the body clock actually is, and gives a
personalised weekly sleep prescription — when to sleep, when to get light, when to
eat, and when to nap.

This file is the working brief for anyone (human or AI) extending the codebase.

---

## Tech stack

- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS, dark by default
- **Database + auth:** Supabase (magic-link, Postgres, RLS)
- **AI coaching:** Claude API (`claude-sonnet-4-6`)
- **Wearables:** Garmin Connect (OAuth 1.0a), Fitbit Web API (OAuth 2.0)
- **Notifications:** Twilio SMS, triggered by Vercel cron
- **Deployment:** Vercel · **Package manager:** npm

---

## Architecture at a glance

```
app/
  (auth)/login            Magic-link sign-in
  auth/callback           Session exchange → onboarding or dashboard
  onboarding/steps/*      job → schedule → baseline → wearable
  dashboard               Today card, next-action banner, circadian clock, week
  schedule                Full shift list + single/bulk entry
  prescription/[weekId]   Full weekly prescription detail
  wearable                Connect + manual sync + actual-vs-recommended chart
  api/
    prescription          POST: build circadian state + generate via Claude
    shifts                POST: bulk shift import (JSON)
    wearable/garmin       GET: pull last 7 days of Garmin sleep
    wearable/fitbit       GET: pull last 7 days of Fitbit sleep
    sms                   POST: Vercel cron, fires sleep/light reminders
  actions.ts              Server actions for all shift + sleep-log mutations
components/               dashboard / prescription / schedule / wearable / ui
lib/
  circadian.ts            The circadian estimate (timezone-correct)
  claude.ts               Prescription generation + deterministic fallback
  garmin.ts / fitbit.ts   Wearable wrappers
  twilio.ts               SMS helpers
  data.ts                 Server-side read helpers (RLS-scoped)
  datetime.ts             Timezone-aware display + timeline math
  nextAction.ts           "What should I do right now" logic
  shiftColors.ts          Single source of truth for shift-type colours
  supabase/               Browser + server + service clients, generated types
hooks/                    Client data hooks (shifts, prescription, wearable)
supabase/migrations/      001_initial_schema.sql — run this first
```

---

## Database

The full schema lives in `supabase/migrations/001_initial_schema.sql`. Paste it
into the Supabase SQL editor and run it before touching app code. Tables:
`profiles`, `shifts`, `prescriptions`, `daily_plans`, `sleep_logs`,
`wearable_tokens` — all with row-level security scoping every row to its owner via
`auth.uid()`.

Regenerate types after schema changes:

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts
```

---

## Core logic

### Circadian engine (`lib/circadian.ts`)

The scientific spine. `estimateCircadianState()` returns the estimated
temperature nadir, current sleep-pressure level, hours awake, the recommended
sleep window, and light exposure/avoidance windows. It:

- does **all** clock math in the user's timezone via `date-fns-tz` (the body clock
  cares about local wall-clock time, not UTC);
- drifts the nadir later when recent shifts are nights;
- always emits a light-avoidance window after a just-finished night shift;
- falls back to a baseline when there's no sleep history yet, and flags it so the
  prescription can tell the user accuracy improves once they log sleep.

It is a simplified, practical model — not a clinical instrument. The UI says so.

### Prescription generation (`lib/claude.ts`)

`generateWeeklyPrescription()` feeds the circadian state + schedule to Claude and
parses strict JSON into a `WeeklyPrescription`. It is wrapped in try/catch with a
deterministic fallback built straight from the circadian windows, so the
dashboard never shows a blank plan. The API route persists the result and explodes
it into `daily_plans` rows for easy querying.

### Wearables

Both optional; the app works fully on self-reported sleep. MVP sync is a manual
pull (button → fetch last 7 days → store in `sleep_logs`).

- **Garmin** — OAuth 1.0a, signed with `oauth-1.0a`. Tokens don't expire.
- **Fitbit** — OAuth 2.0, 8-hour access tokens. `getValidFitbitToken()` refreshes
  before use; token writes are server-side only.

### SMS reminders (`lib/twilio.ts` + `app/api/sms`)

Two opt-in reminder types — sleep window (30 min before) and light exposure (at
window start) — fired by a Vercel cron every 30 minutes. Guard the endpoint with
`CRON_SECRET` in production.

---

## Design language

- **Dark by default.** People open this at 3am.
- **The dashboard answers one question:** what should I do right now? The
  next-action banner leads; everything else supports it.
- **Shift-type colours are fixed app-wide:** day = amber, evening = blue,
  night = indigo, rest = green, off = gray. Defined once in `lib/shiftColors.ts`
  and `tailwind.config.ts`; never hand-pick these per component.
- **The circadian clock** (`components/dashboard/CircadianClock.tsx`) shows the
  nadir, the current time, and the sleep window as an arc on a 24-hour face.
- **Prescriptions read in under two minutes:** summary first, then stacked day
  cards with details tucked behind an expander.

---

## Conventions

- Functional components, TypeScript, no `any`.
- Shift + sleep-log mutations are **server actions** (`app/actions.ts`); Claude and
  wearable calls are **API routes**.
- All circadian math runs server-side, never in the browser.
- All Supabase queries use the typed client from `lib/supabase/types.ts`.
- Tailwind only, no custom CSS beyond `globals.css`.
- Component files PascalCase; everything else camelCase.
- Timestamps stored UTC; converted to the user's timezone only at display time
  (`lib/datetime.ts`).
- Claude calls always have try/catch with a meaningful fallback.

---

## Build & verify

```bash
npm run dev        # local dev on :3000
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

---

## Edge cases worth remembering

- Shifts use full `timestamptz` for start and end, so split shifts, back-to-backs,
  and midnight crossings just work — never store a date and time separately.
- New users with no sleep history get a baseline estimate plus a note.
- Post-night-shift mornings always carry a light-avoidance window.
- Fitbit token refresh is serialised on the unique `(user_id)` token row.
