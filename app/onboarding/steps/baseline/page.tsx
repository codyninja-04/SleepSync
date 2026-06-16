import { saveBaselineStep } from '@/app/actions';
import { StepProgress } from '@/components/onboarding/StepProgress';

// Step 3 — chronotype and an optional baseline sleep. The chronotype nudges the
// nadir estimate; the baseline log gives the circadian engine something real to
// anchor to from day one.
export default function BaselineStep() {
  return (
    <div>
      <StepProgress step={3} />
      <h1 className="text-2xl font-semibold tracking-tight">A quick read on your body</h1>
      <p className="mt-2 text-sm text-neutral-400">
        On a free day with no alarm, are you more of an early riser or a night owl?
      </p>

      <form action={saveBaselineStep} className="mt-8 space-y-6">
        <div>
          <label htmlFor="chronotype" className="block text-sm font-medium text-neutral-300">
            Natural rhythm
          </label>
          <select
            id="chronotype"
            name="chronotype"
            defaultValue="intermediate"
            className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none focus:border-indigo-400/60"
          >
            <option value="morning">Early riser — up early, fade at night</option>
            <option value="intermediate">Somewhere in between</option>
            <option value="evening">Night owl — slow mornings, alive at night</option>
          </select>
        </div>

        <fieldset className="rounded-xl border border-white/10 p-4">
          <legend className="px-1 text-sm font-medium text-neutral-300">
            Last sleep (optional)
          </legend>
          <p className="mb-3 text-xs text-neutral-500">
            Logging your most recent sleep makes your first prescription more accurate.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="baseline_sleep_start" className="block text-xs text-neutral-400">
                Fell asleep
              </label>
              <input
                id="baseline_sleep_start"
                name="baseline_sleep_start"
                type="datetime-local"
                className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
              />
            </div>
            <div>
              <label htmlFor="baseline_sleep_end" className="block text-xs text-neutral-400">
                Woke up
              </label>
              <input
                id="baseline_sleep_end"
                name="baseline_sleep_end"
                type="datetime-local"
                className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
              />
            </div>
          </div>
          <div className="mt-3">
            <label htmlFor="baseline_quality" className="block text-xs text-neutral-400">
              How rested did you feel? (1–10)
            </label>
            <input
              id="baseline_quality"
              name="baseline_quality"
              type="number"
              min={1}
              max={10}
              className="mt-1 w-24 rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
            />
          </div>
        </fieldset>

        <button
          type="submit"
          className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
        >
          Continue
        </button>
      </form>
    </div>
  );
}
