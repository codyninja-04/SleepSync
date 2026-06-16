import { SleepTimeline } from '@/components/ui/SleepTimeline';
import { hhmmToMinutes } from '@/lib/datetime';
import type { PrescriptionDay } from '@/types';

// The headline of each day: when to sleep, shown as both numbers and a 24-hour
// bar, plus the one-line reason.
export function SleepWindowCard({ day }: { day: PrescriptionDay }) {
  const start = hhmmToMinutes(day.sleep_window.start) ?? 0;
  let end = hhmmToMinutes(day.sleep_window.end) ?? start + 450;
  if (end <= start) end += 1440;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-neutral-300">Sleep</span>
        <span className="text-lg font-semibold text-white">
          {day.sleep_window.start} – {day.sleep_window.end}
        </span>
      </div>
      <div className="mt-3">
        <SleepTimeline startMinutes={start} endMinutes={end} />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-neutral-400">{day.sleep_window.rationale}</p>
    </div>
  );
}
