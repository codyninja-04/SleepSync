import { saveJobStep } from '@/app/actions';
import { StepProgress } from '@/components/onboarding/StepProgress';

const PATTERNS: { value: string; label: string }[] = [
  { value: 'rotating', label: 'Rotating (days, evenings, nights)' },
  { value: 'fixed_nights', label: 'Fixed nights' },
  { value: 'fixed_days', label: 'Fixed days' },
  { value: 'fixed_evenings', label: 'Fixed evenings' },
  { value: 'continental', label: 'Continental (2-2-3 style)' },
  { value: 'custom', label: 'Something else' },
];

// Step 1 — who you are and how your work is structured. We need this before any
// circadian math makes sense.
export default function JobStep() {
  return (
    <div>
      <StepProgress step={1} />
      <h1 className="text-2xl font-semibold tracking-tight">Let&apos;s start with your work</h1>
      <p className="mt-2 text-sm text-neutral-400">
        Your shift pattern shapes everything SleepSync recommends. Two quick things.
      </p>

      <form action={saveJobStep} className="mt-8 space-y-6">
        <div>
          <label htmlFor="display_name" className="block text-sm font-medium text-neutral-300">
            What should we call you?
          </label>
          <input
            id="display_name"
            name="display_name"
            required
            placeholder="First name is fine"
            className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none focus:border-indigo-400/60"
          />
        </div>

        <div>
          <label htmlFor="job_type" className="block text-sm font-medium text-neutral-300">
            What do you do?
          </label>
          <input
            id="job_type"
            name="job_type"
            placeholder="e.g. ICU nurse, security, air crew"
            className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none focus:border-indigo-400/60"
          />
        </div>

        <div>
          <label htmlFor="shift_pattern" className="block text-sm font-medium text-neutral-300">
            Your shift pattern
          </label>
          <select
            id="shift_pattern"
            name="shift_pattern"
            defaultValue="rotating"
            className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none focus:border-indigo-400/60"
          >
            {PATTERNS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="timezone" className="block text-sm font-medium text-neutral-300">
            Your timezone
          </label>
          <input
            id="timezone"
            name="timezone"
            defaultValue="Asia/Singapore"
            placeholder="e.g. Europe/London, America/New_York"
            className="mt-2 w-full rounded-xl border border-white/10 bg-neutral-900 px-4 py-3 text-sm outline-none focus:border-indigo-400/60"
          />
          <p className="mt-1.5 text-xs text-neutral-500">
            We do all body-clock math in your local time, so this matters.
          </p>
        </div>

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
