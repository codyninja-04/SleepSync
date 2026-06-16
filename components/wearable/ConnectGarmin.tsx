'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

// Garmin connect + manual sync control. In production the connect button kicks
// off the OAuth 1.0a handshake; here it surfaces the connected state and lets
// the user pull their last 7 days on demand.
export function ConnectGarmin({ connected }: { connected: boolean }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState('');
  const router = useRouter();

  function sync() {
    setMessage('');
    startTransition(async () => {
      const res = await fetch('/api/wearable/garmin');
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
          <h3 className="text-base font-semibold">Garmin</h3>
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
            href="/api/wearable/garmin/connect"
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
