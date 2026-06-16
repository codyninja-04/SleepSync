'use client';

import { useState } from 'react';
import { ShiftTypeBadge } from '@/components/ui/ShiftTypeBadge';
import { SleepWindowCard } from './SleepWindowCard';
import { LightExposureCard } from './LightExposureCard';
import { MealTimingCard } from './MealTimingCard';
import { NapCard } from './NapCard';
import { normalizeShiftType } from '@/lib/shiftColors';
import type { PrescriptionDay } from '@/types';

// One day of the plan. Sleep window and the key tip are always visible; the
// finer detail (light, meals, nap) tucks into an expandable section so the card
// stays scannable.
export function PrescriptionDayCard({ day }: { day: PrescriptionDay }) {
  const [open, setOpen] = useState(false);
  const dateLabel = new Date(day.date).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-white">{dateLabel}</h3>
        <ShiftTypeBadge type={normalizeShiftType(day.shift)} />
      </div>

      <div className="mt-4">
        <SleepWindowCard day={day} />
      </div>

      <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3">
        <p className="text-xs font-medium uppercase tracking-wide text-amber-300/80">Key tip</p>
        <p className="mt-1 text-sm text-neutral-100">{day.key_tip}</p>
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mt-4 text-sm text-indigo-300 transition hover:text-indigo-200"
      >
        {open ? 'Hide detail' : 'Light, meals & naps'}
      </button>

      {open && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <LightExposureCard day={day} />
          <MealTimingCard day={day} />
          <NapCard day={day} />
        </div>
      )}
    </div>
  );
}
