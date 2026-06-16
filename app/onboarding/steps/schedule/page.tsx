import { StepProgress } from '@/components/onboarding/StepProgress';
import { ShiftBulkEntry } from '@/components/schedule/ShiftBulkEntry';

// Step 2 — the upcoming week of shifts. This is the raw material for the first
// prescription, so we make entering it as quick as tapping a few buttons.
export default function ScheduleStep() {
  return (
    <div>
      <StepProgress step={2} />
      <h1 className="text-2xl font-semibold tracking-tight">Your next seven days</h1>
      <p className="mt-2 text-sm text-neutral-400">
        Tap the type for each day, and confirm the hours for any working shift. You
        can always adjust this later from your schedule.
      </p>

      <div className="mt-8">
        <ShiftBulkEntry redirectTo="/onboarding/steps/baseline" />
      </div>
    </div>
  );
}
