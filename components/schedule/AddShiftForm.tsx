'use client';

import { useRef, useTransition } from 'react';
import { addShift } from '@/app/actions';
import { SHIFT_LABELS } from '@/lib/shiftColors';
import type { ShiftType } from '@/types';

// Add a single shift. The bulk entry handles a whole week; this is for the
// one-off — a swapped shift, an extra on-call, a split.
const WORKING_TYPES: ShiftType[] = ['day', 'evening', 'night', 'rest'];

export function AddShiftForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await addShift(formData);
      formRef.current?.reset();
    });
  }

  return (
    <form ref={formRef} action={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label htmlFor="shift_type" className="block text-xs text-neutral-400">
            Type
          </label>
          <select
            id="shift_type"
            name="shift_type"
            className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
          >
            {WORKING_TYPES.map((t) => (
              <option key={t} value={t}>
                {SHIFT_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="start_time" className="block text-xs text-neutral-400">
            Starts
          </label>
          <input
            id="start_time"
            name="start_time"
            type="datetime-local"
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
          />
        </div>
        <div>
          <label htmlFor="end_time" className="block text-xs text-neutral-400">
            Ends
          </label>
          <input
            id="end_time"
            name="end_time"
            type="datetime-local"
            required
            className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
          />
        </div>
      </div>
      <div>
        <label htmlFor="location" className="block text-xs text-neutral-400">
          Location (optional)
        </label>
        <input
          id="location"
          name="location"
          placeholder="Ward 4, Terminal 2…"
          className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-60"
      >
        {pending ? 'Adding…' : 'Add shift'}
      </button>
    </form>
  );
}
