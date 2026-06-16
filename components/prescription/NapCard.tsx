import type { PrescriptionDay } from '@/types';

// Strategic naps — only shown when the plan actually recommends one, so a nap
// suggestion always means something.
export function NapCard({ day }: { day: PrescriptionDay }) {
  if (!day.nap.recommended) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="text-sm font-medium text-neutral-300">Nap</p>
      <p className="mt-2 text-sm text-neutral-200">
        <span className="mr-2">😴</span>
        {day.nap.start} – {day.nap.end}
      </p>
      {day.nap.rationale && (
        <p className="mt-2 text-xs leading-relaxed text-neutral-500">{day.nap.rationale}</p>
      )}
    </div>
  );
}
