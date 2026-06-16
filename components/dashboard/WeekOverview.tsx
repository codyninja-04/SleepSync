import Link from 'next/link';
import { ShiftTypeBadge } from '@/components/ui/ShiftTypeBadge';
import { SleepTimeline } from '@/components/ui/SleepTimeline';
import { hhmmToMinutes } from '@/lib/datetime';
import { normalizeShiftType } from '@/lib/shiftColors';
import type { WeeklyPrescription } from '@/types';

// The seven-day strip under Today. Each row: the date, the shift, and the
// recommended sleep window drawn on a 24-hour timeline. Tapping through opens
// the full prescription.
export function WeekOverview({
  prescription,
  weekId,
}: {
  prescription: WeeklyPrescription;
  weekId: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
          Next 7 days
        </h3>
        <Link
          href={`/prescription/${weekId}`}
          className="text-xs text-indigo-300 transition hover:text-indigo-200"
        >
          Full plan →
        </Link>
      </div>

      <div className="mt-5 space-y-4">
        {prescription.days.map((day) => {
          const start = hhmmToMinutes(day.sleep_window.start) ?? 0;
          let end = hhmmToMinutes(day.sleep_window.end) ?? start + 450;
          if (end <= start) end += 1440; // crosses midnight
          return (
            <div key={day.date} className="grid grid-cols-[auto_1fr] items-center gap-4">
              <div className="w-24">
                <p className="text-sm font-medium text-neutral-200">
                  {new Date(day.date).toLocaleDateString(undefined, {
                    weekday: 'short',
                    day: 'numeric',
                  })}
                </p>
                <ShiftTypeBadge type={normalizeShiftType(day.shift)} className="mt-1" />
              </div>
              <SleepTimeline startMinutes={start} endMinutes={end} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
