import { finishWearableStep } from '@/app/actions';
import { StepProgress } from '@/components/onboarding/StepProgress';

// Step 4 — optional wearable. We frame this as a value-add, not a gate: the app
// works fully on self-reported sleep, a wearable just makes it sharper. Actual
// OAuth connection happens later on the wearable page.
export default function WearableStep() {
  return (
    <div>
      <StepProgress step={4} />
      <h1 className="text-2xl font-semibold tracking-tight">Got a sleep tracker?</h1>
      <p className="mt-2 text-sm text-neutral-400">
        If you wear a Garmin or Fitbit, SleepSync can use your real sleep times
        instead of guesses. Totally optional — you can connect it now or never.
      </p>

      <form action={finishWearableStep} className="mt-8 space-y-3">
        {[
          { value: 'garmin', label: 'Garmin', note: "I'll connect it on the next screen" },
          { value: 'fitbit', label: 'Fitbit', note: "I'll connect it on the next screen" },
          { value: 'none', label: 'No tracker', note: "I'll log sleep manually" },
        ].map((opt, idx) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/25"
          >
            <input
              type="radio"
              name="wearable_type"
              value={opt.value}
              defaultChecked={idx === 2}
              className="h-4 w-4 accent-indigo-400"
            />
            <span className="font-medium text-neutral-100">{opt.label}</span>
            <span className="ml-auto text-xs text-neutral-500">{opt.note}</span>
          </label>
        ))}

        <button
          type="submit"
          className="mt-4 w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200"
        >
          Finish and see my dashboard
        </button>
      </form>
    </div>
  );
}
