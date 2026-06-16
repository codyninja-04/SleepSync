import { hhmmToMinutes } from '@/lib/datetime';
import type { SleepLog, WeeklyPrescription } from '@/types';

// Actual vs recommended sleep, side by side per day. Recommended comes from the
// prescription window; actual from logged/synced sleep. Bars are scaled to a
// 12-hour ceiling so the comparison reads instantly.
const MAX_HOURS = 12;

function recommendedHours(start: string, end: string): number {
  const s = hhmmToMinutes(start) ?? 0;
  let e = hhmmToMinutes(end) ?? s;
  if (e <= s) e += 1440;
  return (e - s) / 60;
}

function actualHoursFor(date: string, logs: SleepLog[]): number | null {
  // Attribute a sleep to the day it ended on (you wake "into" that day).
  const match = logs.find((l) => l.sleep_end.slice(0, 10) === date);
  if (!match) return null;
  return (new Date(match.sleep_end).getTime() - new Date(match.sleep_start).getTime()) / 3_600_000;
}

export function SleepDataChart({
  prescription,
  logs,
}: {
  prescription: WeeklyPrescription;
  logs: SleepLog[];
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
        Recommended vs actual
      </h3>
      <p className="mt-1 text-xs text-neutral-500">
        How your real sleep is tracking against the plan.
      </p>

      <div className="mt-6 space-y-3">
        {prescription.days.map((day) => {
          const rec = recommendedHours(day.sleep_window.start, day.sleep_window.end);
          const actual = actualHoursFor(day.date, logs);
          return (
            <div key={day.date} className="grid grid-cols-[3rem_1fr] items-center gap-3">
              <span className="text-xs text-neutral-400">
                {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short' })}
              </span>
              <div className="space-y-1">
                <Bar label="Plan" hours={rec} color="bg-indigo-500/70" />
                <Bar
                  label="Slept"
                  hours={actual}
                  color={
                    actual == null
                      ? 'bg-white/10'
                      : actual >= rec - 1
                        ? 'bg-green-500/70'
                        : 'bg-amber-500/70'
                  }
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex gap-4 text-xs text-neutral-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500/70" /> Recommended
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-green-500/70" /> Actual
        </span>
      </div>
    </div>
  );
}

function Bar({ label, hours, color }: { label: string; hours: number | null; color: string }) {
  const pct = hours == null ? 0 : Math.min(100, (hours / MAX_HOURS) * 100);
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-[10px] text-neutral-500">{label}</span>
      <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
        <span className={`absolute left-0 top-0 h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-12 text-right text-[10px] tabular-nums text-neutral-400">
        {hours == null ? '—' : `${hours.toFixed(1)}h`}
      </span>
    </div>
  );
}
