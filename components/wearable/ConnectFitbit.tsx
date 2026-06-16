'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

// Fitbit connect + manual sync. Connect runs standard OAuth 2.0; sync pulls the
// last 7 days and folds the real sleep times into the circadian estimate.
export function ConnectFitbit({ connected }: { connected: boolean }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const router = useRouter();

  function sync() {
    setMessage('');
    startTransition(async () => {
      const res = await fetch('/api/wearable/fitbit');
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessage(body.error || 'Sync failed.');
        return;
      }
      setMessage(`Pulled ${body.synced ?? 0} sleep sessions.`);
      router.refresh();
    });
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Fitbit</h3>
          <p className="text-xs text-neutral-500">
            {connected ? 'Connected' : 'Not connected'}
          </p>
        </div>
        {connected ? (
          <button
            type="button"
            onClick={sync}
            disabled={pending}
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-200 disabled:opacity-60"
          >
            {pending ? 'Syncing…' : 'Sync last 7 days'}
          </button>
        ) : (
          <a
            href="/api/wearable/fitbit/connect"
            className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-neutral-200 transition hover:border-white/40"
          >
            Connect
          </a>
        )}
      </div>
      {message && <p className="mt-3 text-sm text-neutral-300">{message}</p>}
    </div>
  );
}
