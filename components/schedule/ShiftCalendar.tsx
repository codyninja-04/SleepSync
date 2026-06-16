'use client';

import { useTransition } from 'react';
import { deleteShift } from '@/app/actions';
import { ShiftTypeBadge } from '@/components/ui/ShiftTypeBadge';
import { formatDayInZone, formatRangeInZone } from '@/lib/datetime';
import type { Shift, ShiftType } from '@/types';

// A simple, readable list of upcoming shifts grouped by day. A month grid is
// nice but a chronological list is what a shift worker actually scans before a
// week — and it handles midnight-crossing shifts without contortions.
export function ShiftCalendar({ shifts, timezone }: { shifts: Shift[]; timezone: string }) {
  if (shifts.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center text-sm text-neutral-400">
        No shifts yet. Add a week below and your plan will build around it.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {shifts.map((shift) => (
        <li
          key={shift.id}
          className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
        >
          <div>
            <p className="text-sm font-medium text-neutral-200">
              {formatDayInZone(shift.start_time, timezone)}
            </p>
            <p className="text-xs text-neutral-500">
              {formatRangeInZone(shift.start_time, shift.end_time, timezone)}
              {shift.location ? ` · ${shift.location}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ShiftTypeBadge type={shift.shift_type as ShiftType} />
            <DeleteShiftButton id={shift.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function DeleteShiftButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      aria-label="Delete shift"
      disabled={pending}
      onClick={() => startTransition(() => deleteShift(id))}
      className="text-neutral-600 transition hover:text-red-400 disabled:opacity-50"
    >
      ✕
    </button>
  );
}
