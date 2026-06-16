import Anthropic from '@anthropic-ai/sdk';
import type { CircadianState } from './circadian';
import type { Profile, Shift, SleepLog, WeeklyPrescription } from '@/types';

const client = new Anthropic();

/**
 * Generate a 7-day sleep prescription. The circadian engine supplies the hard
 * numbers (nadir, sleep pressure, light windows); Claude turns them into a
 * practical, human day-by-day plan and handles the edge cases.
 *
 * Always wrap calls to this in a try/catch — on any failure we return a
 * deterministic fallback so the dashboard never shows a blank prescription.
 */
export async function generateWeeklyPrescription(
  shifts: Shift[],
  circadianState: CircadianState,
  profile: Profile,
  recentSleepLogs: SleepLog[],
): Promise<WeeklyPrescription> {
  const shiftSummary =
    shifts
      .map(
        (s) =>
          `${s.shift_type} shift: ${new Date(s.start_time).toLocaleString()} to ${new Date(
            s.end_time,
          ).toLocaleString()}`,
      )
      .join('\n') || 'No shifts entered for this week.';

  const recentSleepSummary =
    recentSleepLogs
      .slice(0, 7)
      .map(
        (log) =>
          `Slept ${new Date(log.sleep_start).toLocaleString()} to ${new Date(
            log.sleep_end,
          ).toLocaleString()}, quality: ${log.quality_score ?? 'not rated'}/10`,
      )
      .join('\n') || 'No sleep logged yet.';

  const baselineNote = circadianState.usedBaseline
    ? '\nNOTE: This worker has not logged any sleep yet, so the circadian estimate uses a standard baseline. Mention in the week summary that accuracy improves after they log a few sleep sessions.'
    : '';

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `You are a sleep medicine specialist advising a shift worker on optimising their sleep around their upcoming schedule.

Worker profile:
- Job type: ${profile.job_type ?? 'unknown'}
- Shift pattern: ${profile.shift_pattern}
- Chronotype: ${profile.chronotype ?? 'unknown'}
- Timezone: ${profile.timezone}

Current circadian state:
- Estimated body temperature nadir: ${circadianState.estimatedNadir.toLocaleString()}
- Hours currently awake: ${circadianState.hoursAwake.toFixed(1)}
- Sleep pressure level: ${circadianState.sleepPressureLevel}${baselineNote}

Upcoming shifts this week:
${shiftSummary}

Recent sleep history (last 7 days):
${recentSleepSummary}

Generate a practical day-by-day sleep prescription for the next 7 days.
Base recommendations on circadian science: sleep timing relative to the nadir,
strategic light exposure and avoidance, meal timing for circadian alignment,
and nap strategies where helpful. On any day following a night shift, ALWAYS
include a morning light-avoidance window so daytime sleep is protected.

Keep the language practical, not clinical. This person is not a doctor.
Explain briefly why each recommendation helps.

Respond ONLY with valid JSON. No markdown, no preamble.

{
  "week_summary": "<2-3 sentence overview of the week's challenges and strategy>",
  "days": [
    {
      "date": "<YYYY-MM-DD>",
      "shift": "<shift type or 'off'>",
      "sleep_window": {
        "start": "<HH:MM 24hr>",
        "end": "<HH:MM 24hr>",
        "rationale": "<one sentence why this timing>"
      },
      "nap": {
        "recommended": <boolean>,
        "start": "<HH:MM or null>",
        "end": "<HH:MM or null>",
        "rationale": "<one sentence or null>"
      },
      "light_exposure": {
        "seek_light_at": "<HH:MM or null>",
        "avoid_light_from": "<HH:MM or null>",
        "rationale": "<one sentence>"
      },
      "meal_timing": {
        "first_meal": "<HH:MM>",
        "last_meal": "<HH:MM>",
        "rationale": "<one sentence>"
      },
      "key_tip": "<the single most important thing to do today>"
    }
  ]
}`,
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim()) as WeeklyPrescription;

    if (!parsed.days || !Array.isArray(parsed.days)) {
      throw new Error('Claude returned an unexpected shape');
    }
    return parsed;
  } catch (err) {
    console.error('generateWeeklyPrescription failed, using fallback:', err);
    return fallbackPrescription(shifts, circadianState, profile.timezone);
  }
}

/**
 * Deterministic fallback built straight from the circadian windows. Not as rich
 * as Claude's output, but it always renders and is never wrong about the math.
 */
function fallbackPrescription(
  shifts: Shift[],
  circadianState: CircadianState,
  _timezone: string,
): WeeklyPrescription {
  const fmt = (d: Date) =>
    d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

  const start = fmt(circadianState.recommendedSleepWindow.optimal);
  const end = fmt(
    new Date(circadianState.recommendedSleepWindow.optimal.getTime() + 7.5 * 60 * 60 * 1000),
  );

  const days = Array.from({ length: 7 }).map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const dateStr = date.toISOString().slice(0, 10);
    const shift = shifts.find((s) => s.start_time.slice(0, 10) === dateStr);
    return {
      date: dateStr,
      shift: shift?.shift_type ?? 'off',
      sleep_window: {
        start,
        end,
        rationale: 'Anchored to your estimated body-clock low point.',
      },
      nap: {
        recommended: circadianState.sleepPressureLevel === 'high',
        start: circadianState.sleepPressureLevel === 'high' ? '14:00' : null,
        end: circadianState.sleepPressureLevel === 'high' ? '14:20' : null,
        rationale:
          circadianState.sleepPressureLevel === 'high'
            ? 'A short nap takes the edge off high sleep pressure without ruining your main sleep.'
            : null,
      },
      light_exposure: {
        seek_light_at: fmt(circadianState.lightExposureWindows[0]?.start ?? new Date()),
        avoid_light_from: fmt(circadianState.lightAvoidanceWindows[0]?.start ?? new Date()),
        rationale: 'Light at the right time locks your clock in; light at the wrong time delays it.',
      },
      meal_timing: {
        first_meal: '08:00',
        last_meal: '20:00',
        rationale: 'Eating in daylight hours keeps your metabolism aligned with your clock.',
      },
      key_tip: 'Protect your main sleep window — treat it as a fixed appointment.',
    };
  });

  return {
    week_summary:
      'We could not reach the AI coach, so here is a plan built directly from your circadian estimate. It is conservative but sound. Try regenerating in a moment for a richer, schedule-aware version.',
    days,
  };
}
