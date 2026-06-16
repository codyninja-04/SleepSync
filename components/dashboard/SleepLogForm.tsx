'use client';

import { useRef, useTransition } from 'react';
import { logSleep, deleteSleepLog } from '@/app/actions';
import { SleepQualityBar } from '@/components/ui/SleepQualityBar';
import { formatDayInZone, formatRangeInZone } from '@/lib/datetime';
import type { SleepLog } from '@/types';

// Manual sleep logging plus a short history. Every log makes the circadian
// estimate sharper, so we keep entry friction low — two times and an optional
// rating.
export function SleepLogForm({ timezone, recentLogs }: { timezone: string; recentLogs: SleepLog[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await logSleep(formData);
      formRef.current?.reset();
    });
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="text-sm font-medium uppercase tracking-[0.18em] text-neutral-400">
        Log a sleep
      </h3>

      <form ref={formRef} action={handleSubmit} className="mt-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sleep_start" className="block text-xs text-neutral-400">
              Fell asleep
            </label>
            <input
              id="sleep_start"
              name="sleep_start"
              type="datetime-local"
              required
              className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
            />
          </div>
          <div>
            <label htmlFor="sleep_end" className="block text-xs text-neutral-400">
              Woke up
            </label>
            <input
              id="sleep_end"
              name="sleep_end"
              type="datetime-local"
              required
              className="mt-1 w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
            />
          </div>
        </div>
        <div className="flex items-end gap-3">
          <div>
            <label htmlFor="quality_score" className="block text-xs text-neutral-400">
              How rested? (1–10)
            </label>
            <input
              id="quality_score"
              name="quality_score"
              type="number"
              min={1}
              max={10}
              className="mt-1 w-24 rounded-lg border border-white/10 bg-neutral-900 px-3 py-2 text-sm outline-none focus:border-indigo-400/60"
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="ml-auto rounded-lg bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-60"
          >
            {pending ? 'Saving…' : 'Log sleep'}
          </button>
        </div>
      </form>

      {recentLogs.length > 0 && (
        <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
          {recentLogs.map((log) => (
            <li key={log.id} className="flex items-center justify-between gap-3 text-sm">
              <div>
                <p className="text-neutral-200">{formatDayInZone(log.sleep_start, timezone)}</p>
                <p className="text-xs text-neutral-500">
                  {formatRangeInZone(log.sleep_start, log.sleep_end, timezone)}
                  {log.source !== 'manual' && (
                    <span className="ml-2 rounded bg-white/10 px-1.5 py-0.5 text-[10px] uppercase">
                      {log.source}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <SleepQualityBar score={log.quality_score} />
                <DeleteButton id={log.id} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DeleteButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      aria-label="Delete sleep log"
      disabled={pending}
      onClick={() => startTransition(() => deleteSleepLog(id))}
      className="text-neutral-600 transition hover:text-red-400 disabled:opacity-50"
    >
      ✕
    </button>
  );
}
