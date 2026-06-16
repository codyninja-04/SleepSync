import type { CircadianState } from './circadian';
import type { Shift } from '@/types';

// Turns the circadian windows + the current shift into the single thing the
// dashboard leads with: what should I be doing right now, and what's next?

export type ActionKind = 'sleep' | 'light' | 'avoid_light' | 'prep_shift' | 'on_shift' | 'free';

export interface NextAction {
  kind: ActionKind;
  now: string; // human label for what to do now
  detail: string; // one supporting sentence
  next?: { label: string; at: Date }; // the upcoming action and when it starts
}

function within(now: Date, start: Date, end: Date) {
  return now.getTime() >= start.getTime() && now.getTime() <= end.getTime();
}

export function deriveNextAction(
  state: CircadianState,
  currentShift: Shift | null,
  nextShift: Shift | null,
  now: Date,
): NextAction {
  // On shift right now.
  if (currentShift && within(now, new Date(currentShift.start_time), new Date(currentShift.end_time))) {
    return {
      kind: 'on_shift',
      now: "You're on shift",
      detail: 'Stay on top of fluids and light. We’ll line up your sleep for when you clock off.',
      next: { label: 'Wind-down window', at: state.recommendedSleepWindow.optimal },
    };
  }

  // Inside a light-avoidance window (e.g. the post-night commute home).
  const avoidNow = state.lightAvoidanceWindows.find((w) => within(now, w.start, w.end));
  if (avoidNow) {
    return {
      kind: 'avoid_light',
      now: 'Keep the light low',
      detail: 'Sunglasses on, blinds down. Bright light now will push your body clock the wrong way.',
      next: { label: 'Sleep window opens', at: state.recommendedSleepWindow.optimal },
    };
  }

  // Inside the recommended sleep window.
  if (within(now, state.recommendedSleepWindow.earliest, state.recommendedSleepWindow.latest)) {
    return {
      kind: 'sleep',
      now: 'Time to sleep',
      detail: 'This is your window. Dark, cool, quiet — protect it like an appointment.',
    };
  }

  // Inside a light-seeking window.
  const lightNow = state.lightExposureWindows.find((w) => within(now, w.start, w.end));
  if (lightNow) {
    return {
      kind: 'light',
      now: 'Get bright light now',
      detail: '20 minutes outside or by a window helps lock your clock to your schedule.',
      next: { label: 'Sleep window opens', at: state.recommendedSleepWindow.optimal },
    };
  }

  // A shift coming up in the next 3 hours → prep.
  if (nextShift) {
    const start = new Date(nextShift.start_time);
    const hoursTo = (start.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (hoursTo > 0 && hoursTo <= 3) {
      return {
        kind: 'prep_shift',
        now: 'Prep for your shift',
        detail: 'Eat something, get some light, and caffeinate now if you’re going to — not later.',
        next: { label: 'Shift starts', at: start },
      };
    }
  }

  // Otherwise: nothing urgent, just surface the next scheduled thing.
  const upcoming = nextUpcoming(state, now);
  return {
    kind: 'free',
    now: 'Nothing scheduled right now',
    detail: 'You’re between windows. Live your life — we’ll nudge you when it matters.',
    next: upcoming,
  };
}

function nextUpcoming(state: CircadianState, now: Date): NextAction['next'] {
  const candidates: { label: string; at: Date }[] = [
    { label: 'Sleep window opens', at: state.recommendedSleepWindow.optimal },
    ...state.lightExposureWindows.map((w) => ({ label: 'Light exposure', at: w.start })),
  ].filter((c) => c.at.getTime() > now.getTime());

  candidates.sort((a, b) => a.at.getTime() - b.at.getTime());
  return candidates[0];
}
