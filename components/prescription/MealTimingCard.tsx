import type { PrescriptionDay } from '@/types';

// Meal timing for circadian alignment — eating in the body's "day" keeps
// metabolism in step with the clock.
export function MealTimingCard({ day }: { day: PrescriptionDay }) {
  const { first_meal, last_meal, rationale } = day.meal_timing;
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="text-sm font-medium text-neutral-300">Meals</p>
      <p className="mt-2 text-sm text-neutral-200">
        <span className="mr-2">🍽️</span>First{' '}
        <span className="font-semibold text-white">{first_meal}</span> · last{' '}
        <span className="font-semibold text-white">{last_meal}</span>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-neutral-500">{rationale}</p>
    </div>
  );
}
