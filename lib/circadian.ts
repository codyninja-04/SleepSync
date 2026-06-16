import { fromZonedTime, toZonedTime } from 'date-fns-tz';
import type { Chronotype, Shift, SleepLog } from '@/types';

// The circadian engine. This is the scientific spine of SleepSync: every
// prescription Claude generates is anchored to a calculated estimate of where
// the user's body clock actually is, rather than guesswork.
//
// IMPORTANT: this is a simplified, practical model — not a clinical instrument.
// The UI and README say so plainly. It is meant to give shift workers a useful
// intuition for their own biology, not a medical diagnosis.

export interface CircadianState {
  estimatedNadir: Date; // Body temperature minimum, roughly 2hrs before natural wake
  sleepPressureLevel: 'low' | 'moderate' | 'high' | 'critical';
  hoursAwake: number;
  recommendedSleepWindow: {
    earliest: Date;
    latest: Date;
    optimal: Date;
  };
  lightAvoidanceWindows: { start: Date; end: Date }[];
  lightExposureWindows: { start: Date; end: Date }[];
  // True when we had no sleep history to work from and fell back to a baseline.
  // The prescription should tell the user accuracy improves once they log sleep.
  usedBaseline: boolean;
}

const HOUR = 60 * 60 * 1000;

/**
 * Estimate the user's current circadian state.
 *
 * All clock math is done in the user's local timezone — the body clock cares
 * about local wall-clock time, not UTC. Timestamps come out of the database in
 * UTC; we convert to the zone, reason about hours-of-day there, then convert
 * back to a real UTC instant for storage and display.
 */
export function estimateCircadianState(
  recentShifts: Shift[],
  recentSleepLogs: SleepLog[],
  currentTime: Date,
  chronotype: Chronotype,
  timezone: string = 'Asia/Singapore',
): CircadianState {
  // 1. Find the most recent completed sleep period and work out how long the
  //    user has been awake since.
  const lastSleep = [...recentSleepLogs].sort(
    (a, b) => new Date(b.sleep_end).getTime() - new Date(a.sleep_end).getTime(),
  )[0];

  const usedBaseline = !lastSleep;

  const hoursAwake = lastSleep
    ? Math.max(0, (currentTime.getTime() - new Date(lastSleep.sleep_end).getTime()) / HOUR)
    : 16; // sensible default for a fresh user with no logs yet

  // 2. Sleep pressure (adenosine buildup) grows roughly with time awake.
  const sleepPressureLevel: CircadianState['sleepPressureLevel'] =
    hoursAwake < 8 ? 'low' : hoursAwake < 14 ? 'moderate' : hoursAwake < 20 ? 'high' : 'critical';

  // 3. Estimate the temperature nadir. A day-working person's nadir sits around
  //    04:00–05:00 local. Night workers drift later as their clock chases the
  //    new schedule, so we nudge the nadir later when recent shifts are nights.
  const chronotypeOffsetHours = chronotype === 'morning' ? 0 : chronotype === 'evening' ? 2 : 1;
  const nightShiftDrift = recentNightShiftDrift(recentShifts, currentTime);

  const nadirHourLocal = 4 + chronotypeOffsetHours + nightShiftDrift; // local hour-of-day

  const estimatedNadir = setLocalHour(currentTime, nadirHourLocal, timezone);

  // 4. Optimal sleep onset is ~6h before the nadir. Give a window around it.
  const optimalSleepStart = new Date(estimatedNadir.getTime() - 6 * HOUR);
  const earliestSleep = new Date(optimalSleepStart.getTime() - 90 * 60 * 1000);
  const latestSleep = new Date(optimalSleepStart.getTime() + 2 * HOUR);

  // 5. Light: avoid bright light in the 2h before sleep (it pushes the clock
  //    later and suppresses melatonin); seek light ~8h after the nadir to lock
  //    the clock in. After a night shift, the post-shift morning IS the danger
  //    zone — bright light on the commute home wrecks daytime sleep — so we
  //    always emit an avoidance window covering it.
  const lightAvoidanceStart = new Date(optimalSleepStart.getTime() - 2 * HOUR);
  const lightExposureStart = new Date(estimatedNadir.getTime() + 8 * HOUR);

  const lightAvoidanceWindows: CircadianState['lightAvoidanceWindows'] = [
    { start: lightAvoidanceStart, end: optimalSleepStart },
  ];

  const postNight = postNightShiftWindow(recentShifts, currentTime);
  if (postNight) lightAvoidanceWindows.push(postNight);

  return {
    estimatedNadir,
    sleepPressureLevel,
    hoursAwake,
    recommendedSleepWindow: {
      earliest: earliestSleep,
      optimal: optimalSleepStart,
      latest: latestSleep,
    },
    lightAvoidanceWindows,
    lightExposureWindows: [
      { start: lightExposureStart, end: new Date(lightExposureStart.getTime() + 2 * HOUR) },
    ],
    usedBaseline,
  };
}

/**
 * Set a wall-clock hour in the user's timezone and return the equivalent UTC
 * instant. e.g. setLocalHour(now, 4, 'Asia/Singapore') => the Date that is
 * 04:00 today in Singapore, expressed as a real UTC Date.
 */
function setLocalHour(reference: Date, hourOfDay: number, timezone: string): Date {
  const zoned = toZonedTime(reference, timezone);
  // Allow fractional / overflowing hours to roll the date correctly.
  zoned.setHours(0, 0, 0, 0);
  const withHours = new Date(zoned.getTime() + hourOfDay * HOUR);
  return fromZonedTime(withHours, timezone);
}

/**
 * How many hours the nadir has likely drifted later because of recent night
 * work. Each night shift in the last few days nudges the clock later, capped so
 * the estimate stays sane.
 */
function recentNightShiftDrift(recentShifts: Shift[], currentTime: Date): number {
  const threeDaysAgo = currentTime.getTime() - 3 * 24 * HOUR;
  const recentNights = recentShifts.filter(
    (s) => s.shift_type === 'night' && new Date(s.start_time).getTime() >= threeDaysAgo,
  ).length;
  return Math.min(recentNights * 1.5, 6);
}

/**
 * If the user just finished a night shift (within the last ~3h), return a light
 * avoidance window covering the commute home and wind-down, so morning daylight
 * does not blow up their daytime sleep.
 */
function postNightShiftWindow(
  recentShifts: Shift[],
  currentTime: Date,
): { start: Date; end: Date } | null {
  const justEndedNight = recentShifts.find((s) => {
    if (s.shift_type !== 'night') return false;
    const end = new Date(s.end_time).getTime();
    const since = (currentTime.getTime() - end) / HOUR;
    return since >= 0 && since <= 3;
  });
  if (!justEndedNight) return null;
  const end = new Date(justEndedNight.end_time);
  return { start: end, end: new Date(end.getTime() + 3 * HOUR) };
}
