import { ShiftTypeBadge } from '@/components/ui/ShiftTypeBadge';
import { formatRangeInZone } from '@/lib/datetime';
import type { CircadianState } from '@/lib/circadian';
import type { Shift, ShiftType } from '@/types';

// Today at a glance: the shift (if any), the recommended sleep window, and the
// current read on sleep pressure. Sits just under the next-action banner.
const PRESSURE_COPY: Record<CircadianState['sleepPressureLevel'], string> = {
  low: 'Tank is full',
  moderate: 'Building',
  high: 'Running low',
  critical: 'Empty — sleep soon',
};

const PRESSURE_COLOR: Record<CircadianState['sleepPressureLevel'], string> = {
  low: 'text-green-400',
  moderate: 'text-amber-400',
  high: 'text-orange-400',
  critical: 'text-red-400',
};

export function TodayCard({
  state,
  todayShift,
  timezone,
}: {
  state: CircadianState;
  todayShift: Shift | null;
  timezone: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">Today</h3>
        {todayShift ? (
          <ShiftTypeBadge type={todayShift.shift_type as ShiftType} />
        ) : (
          <ShiftTypeBadge type="off" />
        )}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        <Stat
          label="Sleep window"
          value={formatRangeInZone(
            state.recommendedSleepWindow.optimal,
            new Date(state.recommendedSleepWindow.optimal.getTime() + 7.5 * 60 * 60 * 1000),
            timezone,
          )}
        />
        <Stat
          label="Sleep pressure"
          value={PRESSURE_COPY[state.sleepPressureLevel]}
          valueClass={PRESSURE_COLOR[state.sleepPressureLevel]}
        />
        <Stat label="Awake for" value={`${state.hoursAwake.toFixed(0)} hrs`} />
      </div>

      {state.usedBaseline && (
        <p className="mt-5 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-neutral-400">
          We&apos;re using a baseline estimate for now. Log a sleep or two and this gets noticeably
          sharper.
        </p>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  valueClass = 'text-white',
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div>
      <p className="text-xs text-neutral-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${valueClass}`}>{value}</p>
    </div>
  );
}
