import { redirect } from 'next/navigation';
import { AppNav } from '@/components/AppNav';
import { TodayCard } from '@/components/dashboard/TodayCard';
import { NextActionBanner } from '@/components/dashboard/NextActionBanner';
import { CircadianClock } from '@/components/dashboard/CircadianClock';
import { WeekOverview } from '@/components/dashboard/WeekOverview';
import { GeneratePrescriptionButton } from '@/components/dashboard/GeneratePrescriptionButton';
import { SleepLogForm } from '@/components/dashboard/SleepLogForm';
import { EmptyState } from '@/components/ui/EmptyState';
import { estimateCircadianState } from '@/lib/circadian';
import { deriveNextAction } from '@/lib/nextAction';
import { minutesIntoLocalDay, weekStart } from '@/lib/datetime';
import {
  getProfile,
  getShifts,
  getRecentSleepLogs,
  getPrescriptionByWeek,
  splitCurrentNextShift,
  todayShift,
} from '@/lib/data';
import type { Chronotype } from '@/types';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const profile = await getProfile();
  if (!profile) redirect('/onboarding');

  const [shifts, sleepLogs] = await Promise.all([getShifts(), getRecentSleepLogs()]);

  const now = new Date();
  const tz = profile.timezone;

  const state = estimateCircadianState(
    shifts,
    sleepLogs,
    now,
    (profile.chronotype ?? 'intermediate') as Chronotype,
    tz,
  );

  const { current, next } = splitCurrentNextShift(shifts, now);
  const action = deriveNextAction(state, current, next, now);

  const ws = weekStart(now);
  const prescription = await getPrescriptionByWeek(ws);

  // Clock positions, computed server-side in the user's timezone.
  const nowMinutes = minutesIntoLocalDay(now, tz);
  const nadirMinutes = minutesIntoLocalDay(state.estimatedNadir, tz);
  const sleepStartMinutes = minutesIntoLocalDay(state.recommendedSleepWindow.optimal, tz);
  let sleepEndMinutes = minutesIntoLocalDay(
    new Date(state.recommendedSleepWindow.optimal.getTime() + 7.5 * 60 * 60 * 1000),
    tz,
  );
  if (sleepEndMinutes <= sleepStartMinutes) sleepEndMinutes += 1440;

  return (
    <>
      <AppNav name={profile.display_name} />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">
          Evening, {profile.display_name.split(' ')[0]}
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Here&apos;s where your body clock is and what it needs from you.
        </p>

        <div className="mt-6">
          <NextActionBanner action={action} timezone={tz} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto]">
          <TodayCard state={state} todayShift={todayShift(shifts, now)} timezone={tz} />
          <CircadianClock
            nowMinutes={nowMinutes}
            nadirMinutes={nadirMinutes}
            sleepStartMinutes={sleepStartMinutes}
            sleepEndMinutes={sleepEndMinutes}
          />
        </div>

        <div className="mt-6">
          {shifts.length === 0 ? (
            <EmptyState
              title="Add your shifts to get started"
              description="SleepSync builds your plan around your real schedule. Pop in your next week of shifts and we’ll do the rest."
              actionLabel="Add my schedule"
              actionHref="/schedule"
            />
          ) : prescription ? (
            <WeekOverview prescription={prescription.prescription} weekId={ws} />
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
              <h3 className="text-base font-semibold">Ready for this week&apos;s plan</h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-neutral-400">
                Your shifts are in. Generate a personalised 7-day sleep prescription built around
                them and your body clock.
              </p>
              <div className="mt-5 flex justify-center">
                <GeneratePrescriptionButton />
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <SleepLogForm timezone={tz} recentLogs={sleepLogs.slice(0, 5)} />
          {prescription && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
                Refresh your plan
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                Changed your shifts or logged new sleep? Regenerate to fold it in.
              </p>
              <div className="mt-4">
                <GeneratePrescriptionButton label="Regenerate plan" regenerate />
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
