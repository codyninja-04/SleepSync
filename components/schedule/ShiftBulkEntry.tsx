'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addShiftsBulk, type BulkShiftInput } from '@/app/actions';
import { SHIFT_CLASSES, SHIFT_LABELS } from '@/lib/shiftColors';
import type { ShiftType } from '@/types';

// Enter a whole week of shifts at once. Each day gets a type and, for working
// shifts, a start/end time. This is the fast path for onboarding and for
// dropping in a new rotation. Off/rest days are kept for context but only
// working shifts are persisted.
const SHIFT_TYPES: ShiftType[] = ['day', 'evening', 'night', 'rest', 'off'];

// Sensible default clock times per shift type so the user mostly just confirms.
const DEFAULT_TIMES: Record<ShiftType, { start: string; end: string }> = {
  day: { start: '07:00', end: '15:00' },
  evening: { start: '15:00', end: '23:00' },
  night: { start: '23:00', end: '07:00' },
  rest: { start: '', end: '' },
  off: { start: '', end: '' },
};

interface DayRow {
  date: string; // YYYY-MM-DD
  type: ShiftType;
  start: string; // HH:MM
  end: string; // HH:MM
}

function nextSevenDays(): DayRow[] {
  const rows: DayRow[] = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    rows.push({
      date: d.toISOString().slice(0, 10),
      type: 'off',
      start: '',
      end: '',
    });
  }
  return rows;
}

/** Combine a YYYY-MM-DD and HH:MM into a local ISO-ish string the action parses.
 *  Night shifts whose end is earlier than start roll into the next day. */
function toTimestamps(row: DayRow): { start_time: string; end_time: string } {
  const start = `${row.date}T${row.start}:00`;
  const startDate = new Date(start);
  const [eh, em] = row.end.split(':').map(Number);
  const endDate = new Date(startDate);
  endDate.setHours(eh, em, 0, 0);
  if (endDate.getTime() <= startDate.getTime()) {
    endDate.setDate(endDate.getDate() + 1); // crosses midnight
  }
  return { start_time: start, end_time: endDate.toISOString() };
}

export function ShiftBulkEntry({ redirectTo }: { redirectTo?: string }) {
  const [rows, setRows] = useState<DayRow[]>(nextSevenDays);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function setType(i: number, type: ShiftType) {
    setRows((prev) =>
      prev.map((r, idx) =>
        idx === i ? { ...r, type, start: DEFAULT_TIMES[type].start, end: DEFAULT_TIMES[type].end } : r,
      ),
    );
  }

  function setField(i: number, field: 'start' | 'end', value: string) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));
  }

  function handleSave() {
    const payload: BulkShiftInput[] = rows
      .filter((r) => r.type !== 'off' && r.type !== 'rest' && r.start && r.end)
      .map((r) => {
        const ts = toTimestamps(r);
        return { shift_type: r.type, start_time: ts.start_time, end_time: ts.end_time };
      });

    startTransition(async () => {
      await addShiftsBulk(payload);
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    });
  }

  return (
    <div className="space-y-3">
      {rows.map((row, i) => {
        const classes = SHIFT_CLASSES[row.type];
        const working = row.type === 'day' || row.type === 'evening' || row.type === 'night';
        return (
          <div
            key={row.date}
            className={`rounded-xl border ${classes.border} ${classes.bg} p-3`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-28 text-sm font-medium text-neutral-200">
                {new Date(row.date).toLocaleDateString(undefined, {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}
              </span>

              <div className="flex flex-wrap gap-1.5">
                {SHIFT_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(i, t)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      row.type === t
                        ? `${SHIFT_CLASSES[t].dot} text-neutral-950`
                        : 'bg-white/5 text-neutral-300 hover:bg-white/10'
                    }`}
                  >
                    {SHIFT_LABELS[t]}
                  </button>
                ))}
              </div>

              {working && (
                <div className="ml-auto flex items-center gap-2">
                  <input
                    type="time"
                    value={row.start}
                    onChange={(e) => setField(i, 'start', e.target.value)}
                    className="rounded-lg border border-white/10 bg-neutral-900 px-2 py-1 text-xs outline-none focus:border-indigo-400/60"
                  />
                  <span className="text-neutral-500">→</span>
                  <input
                    type="time"
                    value={row.end}
                    onChange={(e) => setField(i, 'end', e.target.value)}
                    className="rounded-lg border border-white/10 bg-neutral-900 px-2 py-1 text-xs outline-none focus:border-indigo-400/60"
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={handleSave}
        disabled={pending}
        className="mt-2 w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-60"
      >
        {pending ? 'Saving your week…' : 'Save this week'}
      </button>
    </div>
  );
}
