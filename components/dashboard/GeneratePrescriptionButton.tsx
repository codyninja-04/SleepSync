'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

// Triggers prescription generation via the API route, then refreshes the page
// to show the result. Used both for the first-ever plan and for regenerating
// after the schedule changes.
export function GeneratePrescriptionButton({
  label = 'Generate this week’s plan',
  regenerate = false,
}: {
  label?: string;
  regenerate?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const router = useRouter();

  function run() {
    setError('');
    startTransition(async () => {
      const res = await fetch('/api/prescription', { method: 'POST' });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || 'Could not generate a plan. Try again in a moment.');
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={run}
        disabled={pending}
        className={`rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
          regenerate
            ? 'border border-white/15 text-neutral-200 hover:border-white/40'
            : 'bg-white text-neutral-950 hover:bg-neutral-200'
        }`}
      >
        {pending ? 'Reading your schedule…' : label}
      </button>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
