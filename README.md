# SleepSync

A dynamic sleep coach built specifically for shift workers.

Standard sleep apps assume you go to bed at the same time every night. SleepSync
doesn't. It reads your rotating shift schedule, estimates where your body clock
actually is, and writes you a personalised weekly sleep prescription — when to
sleep, when to get light, when to eat, and when a strategic nap will save you.

> **Not a medical device.** SleepSync gives practical, science-informed guidance
> built on a simplified model of your circadian rhythm. It is not a clinical tool
> and does not replace advice from a doctor.

---

## Why it exists

Shift workers — nurses, factory crew, security, air crew — carry some of the
worst health outcomes of any working population, and wrecked sleep is a big part
of it. The apps that exist treat them like everyone else. A 7am alarm suggestion
means nothing to someone who just clocked off a night shift at 6am. SleepSync is
built around the reality of rotating schedules, not the fiction of a 9-to-5.

---

## How it works

1. **You enter your shifts.** Days, evenings, nights, splits — whatever your week
   looks like.
2. **SleepSync estimates your circadian phase.** A model in `lib/circadian.ts`
   works out your body-temperature low point, your current sleep pressure, and the
   light windows that matter — all in your local timezone.
3. **Claude writes the plan.** The circadian estimate plus your schedule go to
   Claude, which returns a practical day-by-day prescription with plain-language
   reasons for each call.
4. **The dashboard tells you what to do now.** One clear next action at any
   moment: sleep, get light, avoid light, prep for a shift, or nothing at all.

Connect a Garmin or Fitbit and the plan runs on your real sleep times instead of
self-reported ones — sharper windows, fewer guesses.

---

## Tech stack

| Area            | Choice                                   |
| --------------- | ---------------------------------------- |
| Framework       | Next.js 14 (App Router, TypeScript)      |
| Styling         | Tailwind CSS (dark by default)           |
| Database + auth | Supabase (Postgres, RLS, magic-link)     |
| AI coaching     | Claude API (`claude-sonnet-4-6`)         |
| Wearables       | Garmin Connect (OAuth 1.0a), Fitbit (OAuth 2.0) |
| Notifications   | Twilio SMS via Vercel cron               |
| Deployment      | Vercel                                   |

---

## Getting started

```bash
npm install
cp .env.local.example .env.local   # fill in your credentials
```

**Run the database migration.** Open the Supabase SQL editor, paste
`supabase/migrations/001_initial_schema.sql`, and run it. Then generate types
against your own project (optional — committed types ship with the repo):

```bash
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts
```

**Start the app:**

```bash
npm run dev
```

App runs on `http://localhost:3000`.

### Environment variables

See `.env.local.example`. You need Supabase keys to run anything; the Anthropic
key powers prescriptions; Garmin/Fitbit/Twilio keys are only needed for those
features. Set `CRON_SECRET` in production to protect the SMS cron endpoint.

---

## Project layout

```
app/            Routes — landing, auth, onboarding, dashboard, schedule,
                prescription, wearable, and the API routes.
components/     Dashboard, prescription, schedule, wearable, and UI pieces.
lib/            Circadian engine, Claude client, wearable wrappers, Supabase
                clients, Twilio, date/timezone helpers.
hooks/          Client data hooks for shifts, prescriptions, and wearables.
supabase/       SQL migration (run this first).
```

---

## Roadmap

- **Phase 1 (built):** magic-link auth, onboarding, circadian engine, Claude
  prescriptions, dashboard, manual sleep logging, weekly prescription detail.
- **Phase 2 (built):** Garmin + Fitbit manual sync, actual-vs-recommended chart,
  the circadian clock visual, SMS reminders.
- **Phase 3 (next):** weekly email digest, long-term sleep trends, B2B accounts
  for hospitals and employers, Stripe subscriptions.

---

## A note on the science

The circadian model is deliberately simple — it's a practical guide, not a
clinical instrument. It anchors advice to a calculated estimate of your body's
low point rather than guessing, and it gets sharper the more sleep you log. For a
persistent sleep problem, see a clinician.
