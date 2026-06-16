import type { PrescriptionDay } from '@/types';

// When to chase light and when to hide from it — the lever that actually shifts
// the body clock. After night shifts the avoid-window is the important half.
export function LightExposureCard({ day }: { day: PrescriptionDay }) {
  const { seek_light_at, avoid_light_from, rationale } = day.light_exposure;
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <p className="text-sm font-medium text-neutral-300">Light</p>
      <div className="mt-2 space-y-1.5 text-sm">
        {seek_light_at && (
          <p className="text-neutral-200">
            <span className="mr-2">☀️</span>Seek bright light at{' '}
            <span className="font-semibold text-amber-300">{seek_light_at}</span>
          </p>
        )}
        {avoid_light_from && (
          <p className="text-neutral-200">
            <span className="mr-2">🕶️</span>Avoid light from{' '}
            <span className="font-semibold text-blue-300">{avoid_light_from}</span>
          </p>
        )}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-neutral-500">{rationale}</p>
    </div>
  );
}
