import { redirect } from 'next/navigation';
import { AppNav } from '@/components/AppNav';
import { ConnectGarmin } from '@/components/wearable/ConnectGarmin';
import { ConnectFitbit } from '@/components/wearable/ConnectFitbit';
import { SleepDataChart } from '@/components/wearable/SleepDataChart';
import { createClient } from '@/lib/supabase/server';
import { getProfile, getRecentSleepLogs, getLatestPrescription } from '@/lib/data';

export const dynamic = 'force-dynamic';

// Wearable hub. We frame connecting as an upgrade, not a chore: the before/after
// is spelled out so the value lands before we ask for an OAuth grant.
export default async function WearablePage() {
  const profile = await getProfile();
  if (!profile) redirect('/onboarding');

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: tokens } = await supabase
    .from('wearable_tokens')
    .select('provider')
    .eq('user_id', user!.id);

  const connected = new Set((tokens ?? []).map((t) => t.provider));

  const [logs, prescription] = await Promise.all([
    getRecentSleepLogs(14),
    getLatestPrescription(),
  ]);

  return (
    <>
      <AppNav name={profile.display_name} />
      <main className="mx-auto max-w-3xl px-6 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Wearable</h1>
        <p className="mt-1 text-sm text-neutral-400">
          Optional, but it sharpens everything. Connect a tracker and your plan runs on your real
          sleep instead of what you remember.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">Without</p>
            <p className="mt-1.5 text-sm text-neutral-300">
              Plans use the sleep you log by hand. Good — and totally workable.
            </p>
          </div>
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/[0.06] p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-indigo-300/80">With</p>
            <p className="mt-1.5 text-sm text-neutral-200">
              Plans use your actual sleep times, automatically. Sharper windows, fewer guesses.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <ConnectGarmin connected={connected.has('garmin')} />
          <ConnectFitbit connected={connected.has('fitbit')} />
        </div>

        {prescription && (
          <div className="mt-8">
            <SleepDataChart prescription={prescription.prescription} logs={logs} />
          </div>
        )}
      </main>
    </>
  );
}
